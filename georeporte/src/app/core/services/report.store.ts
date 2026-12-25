import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiError, toApiError } from '../interceptors/http.interceptor';
import {
  PendingOperation, Report, ReportCategory, ReportDraft, ReportStatus,
} from '../models/report.model';
import { LocationInfoService } from './location-info.service';
import { NetworkService } from './network.service';
import { OfflineStorageService } from './offline-storage.service';
import { ReportApiService } from './report-api.service';

const PAGE_SIZE = 10;

/**
 * Fuente única de verdad. Las páginas leen signals y llaman métodos; no conocen la API ni el
 * almacenamiento. Toda escritura se aplica primero en el teléfono y luego se envía desde una cola.
 */
@Injectable({ providedIn: 'root' })
export class ReportStore {
  private readonly api = inject(ReportApiService);
  private readonly storage = inject(OfflineStorageService);
  private readonly network = inject(NetworkService);
  private readonly locationInfo = inject(LocationInfoService);

  private readonly items = signal<Report[]>([]);
  private readonly queue = signal<PendingOperation[]>([]);
  private hidden: string[] = [];
  private inFlight: string | null = null;
  private page = 0;

  readonly ready = signal(false);
  readonly loading = signal(false);
  readonly syncing = signal(false);
  readonly error = signal<string | null>(null);
  readonly hasMore = signal(true);
  readonly lastSync = signal<string | null>(null);
  readonly search = signal('');
  readonly statusFilter = signal<ReportStatus | null>(null);
  readonly categoryFilter = signal<ReportCategory | null>(null);

  readonly reports = this.items.asReadonly();
  readonly pendingCount = computed(() => this.queue().length);
  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    const category = this.categoryFilter();
    return this.items().filter((r) =>
      (!status || r.status === status) &&
      (!category || r.category === category) &&
      (!term || `${r.title} ${r.description} ${r.address ?? ''}`.toLowerCase().includes(term)));
  });

  constructor() {
    // Al recuperar la conexión se vacía la cola sin intervención del usuario.
    effect(() => {
      if (this.ready() && this.network.online()) untracked(() => void this.sync());
    });
  }

  /** Muestra la caché de inmediato y actualiza después desde la red. */
  async start(): Promise<void> {
    const state = await this.storage.load();
    this.items.set(state.reports);
    this.queue.set(state.queue);
    this.hidden = state.hidden;
    this.lastSync.set(state.lastSync);
    this.ready.set(true);
  }

  byId(id: string): Report | undefined {
    return this.items().find((r) => r.id === id);
  }

  photo(id: string): Promise<string | null> {
    return this.storage.photo(id);
  }

  async create(draft: ReportDraft, photo?: string): Promise<Report> {
    const now = new Date().toISOString();
    const report: Report = {
      ...draft, id: crypto.randomUUID(), status: 'pendiente', createdAt: now, updatedAt: now,
      sync: 'pending', local: true,
    };
    if (photo) await this.storage.savePhoto(report.id, photo);
    this.items.update((list) => [report, ...list]);
    await this.enqueue('create', report);
    return report;
  }

  async update(id: string, changes: Partial<Report>, photo?: string | null): Promise<void> {
    if (photo) await this.storage.savePhoto(id, photo);
    if (photo === null) await this.storage.removePhoto(id);
    this.patch(id, { ...changes, updatedAt: new Date().toISOString(), sync: 'pending', local: true });
    const report = this.byId(id);
    if (report) await this.enqueue('update', report);
  }

  async remove(id: string): Promise<void> {
    const report = this.byId(id);
    if (!report) return;
    this.items.update((list) => list.filter((r) => r.id !== id));
    await this.storage.removePhoto(id);
    await this.enqueue('delete', report);
  }

  /** Envía la cola y luego vuelve a leer la primera página. */
  async sync(manual = false): Promise<boolean> {
    if (this.syncing()) return false;
    if (!this.network.online()) return false;
    this.syncing.set(true);
    if (manual) this.queue.update((ops) => ops.map((op) => ({ ...op, failed: false })));
    try {
      this.error.set(null);
      await this.flush();
      if (this.error() === null) await this.refresh();
      return this.error() === null && this.queue().length === 0;
    } finally {
      this.syncing.set(false);
      await this.persist();
      // Cambios hechos mientras se actualizaba el listado.
      if (this.error() === null && this.queue().some((op) => !op.failed)) void this.sync();
    }
  }

  async loadMore(): Promise<void> {
    if (!this.hasMore() || !this.network.online()) return;
    try {
      const batch = await firstValueFrom(this.api.list(this.page + 1, PAGE_SIZE));
      this.page++;
      this.hasMore.set(batch.length === PAGE_SIZE);
      this.merge(batch);
      await this.persist();
    } catch (e) {
      this.error.set(toApiError(e).message);
    }
  }

  /** Incorpora resultados de una búsqueda remota sin perder lo que ya estaba en el teléfono. */
  addFound(found: Report[]): void {
    this.merge(found);
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set(null);
    this.categoryFilter.set(null);
  }

  private async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const first = await firstValueFrom(this.api.list(1, PAGE_SIZE));
      this.page = 1;
      this.hasMore.set(first.length === PAGE_SIZE);
      const waiting = new Set(this.queue().map((op) => op.reportId));
      // Con una API persistente manda el servidor, salvo en lo que aún no se ha enviado.
      this.items.update((list) => list.filter((r) =>
        waiting.has(r.id) || (!environment.reportsApi.persistent && r.local)));
      this.merge(first);
      this.lastSync.set(new Date().toISOString());
      this.error.set(null);
    } catch (e) {
      this.error.set(toApiError(e).message);
    } finally {
      this.loading.set(false);
    }
  }

  private merge(incoming: Report[]): void {
    const deleting = new Set(this.queue().filter((op) => op.type === 'delete').map((op) => op.remoteId));
    const waiting = new Set(this.queue().map((op) => op.reportId));
    const merged = new Map(this.items().map((r) => [r.id, r]));
    for (const remote of incoming) {
      if (deleting.has(remote.remoteId) || this.hidden.includes(remote.remoteId!)) continue;
      const current = merged.get(remote.id);
      const keepLocal = current && (waiting.has(remote.id) || (!environment.reportsApi.persistent && current.local));
      if (!keepLocal) merged.set(remote.id, remote);
    }
    this.items.set([...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  private async enqueue(type: PendingOperation['type'], report: Report): Promise<void> {
    this.queue.update((ops) => {
      const mine = (op: PendingOperation) => op.reportId === report.id && op.opId !== this.inFlight;
      const unsentCreate = ops.some((op) => mine(op) && op.type === 'create');
      if (type === 'update' && ops.some((op) => mine(op) && op.type !== 'delete')) {
        return ops.map((op) => (mine(op) ? { ...op, failed: false } : op)); // ya viajará la última versión
      }
      if (type === 'delete') {
        ops = ops.filter((op) => !mine(op));
        if (unsentCreate) return ops; // nunca llegó al servidor
      }
      return [...ops, { opId: crypto.randomUUID(), type, reportId: report.id, remoteId: report.remoteId }];
    });
    await this.persist();
    void this.sync();
  }

  private async flush(): Promise<void> {
    let op: PendingOperation | undefined;
    while ((op = this.queue().find((o) => !o.failed))) {
      this.inFlight = op.opId;
      try {
        await this.send(op);
        const { opId, reportId } = op;
        this.queue.update((ops) => ops.filter((o) => o.opId !== opId));
        if (!this.queue().some((o) => o.reportId === reportId)) this.patch(reportId, { sync: 'synced' });
      } catch (e) {
        const error: ApiError = toApiError(e);
        if (error.transient) {
          this.error.set(error.message); // se reintenta en la próxima sincronización
          return;
        }
        const { opId, reportId } = op;
        this.queue.update((ops) => ops.map((o) => (o.opId === opId ? { ...o, failed: true } : o)));
        this.patch(reportId, { sync: 'error' });
      } finally {
        this.inFlight = null;
        await this.persist();
      }
    }
  }

  private async send(op: PendingOperation): Promise<void> {
    if (op.type === 'delete') {
      const remoteId = op.remoteId;
      if (!remoteId) return;
      await firstValueFrom(this.api.remove(remoteId));
      if (!environment.reportsApi.persistent) this.hidden.push(remoteId);
      return;
    }
    let report = this.byId(op.reportId);
    if (!report) return;
    if (report.location && !report.address) {
      // Creado sin conexión: se completa la dirección y el clima al enviarlo.
      const info = await firstValueFrom(this.locationInfo.lookup(report.location));
      this.patch(report.id, { address: info.address, weather: report.weather ?? info.weather });
      report = this.byId(op.reportId) ?? report;
    }
    if (op.type === 'create') {
      const saved = await firstValueFrom(this.api.create(report));
      this.patch(report.id, { remoteId: saved.remoteId });
      // Si el usuario lo eliminó mientras viajaba, el borrado pendiente ya puede apuntar al servidor.
      this.queue.update((ops) => ops.map((o) =>
        o.reportId === op.reportId ? { ...o, remoteId: saved.remoteId } : o));
    } else if (report.remoteId) {
      await firstValueFrom(this.api.update(report.remoteId, report));
    }
  }

  private patch(id: string, changes: Partial<Report>): void {
    this.items.update((list) => list.map((r) => (r.id === id ? { ...r, ...changes } : r)));
  }

  private persist(): Promise<void> {
    return this.storage.save({
      reports: this.items(), queue: this.queue(), hidden: this.hidden, lastSync: this.lastSync(),
    });
  }
}
