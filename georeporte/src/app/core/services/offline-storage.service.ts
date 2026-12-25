import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { PendingOperation, Report } from '../models/report.model';

const REPORTS = 'reports';
const QUEUE = 'queue';
const HIDDEN = 'hidden';
const LAST_SYNC = 'lastSync';
const PHOTO = 'photo:';

export interface StoredState {
  reports: Report[];
  queue: PendingOperation[];
  hidden: string[];
  lastSync: string | null;
}

/** Persistencia local. Las fotos completas van en claves propias para que el listado cargue rápido. */
@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  async load(): Promise<StoredState> {
    const [reports, queue, hidden, lastSync] = await Promise.all([
      this.read<Report[]>(REPORTS, []),
      this.read<PendingOperation[]>(QUEUE, []),
      this.read<string[]>(HIDDEN, []),
      this.read<string | null>(LAST_SYNC, null),
    ]);
    return { reports, queue, hidden, lastSync };
  }

  async save(state: StoredState): Promise<void> {
    await Promise.all([
      this.write(REPORTS, state.reports),
      this.write(QUEUE, state.queue),
      this.write(HIDDEN, state.hidden),
      this.write(LAST_SYNC, state.lastSync),
    ]);
  }

  savePhoto(reportId: string, dataUrl: string): Promise<void> {
    return Preferences.set({ key: PHOTO + reportId, value: dataUrl });
  }

  async photo(reportId: string): Promise<string | null> {
    return (await Preferences.get({ key: PHOTO + reportId })).value;
  }

  removePhoto(reportId: string): Promise<void> {
    return Preferences.remove({ key: PHOTO + reportId });
  }

  private async read<T>(key: string, fallback: T): Promise<T> {
    const { value } = await Preferences.get({ key });
    try {
      return value ? (JSON.parse(value) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: unknown): Promise<void> {
    return Preferences.set({ key, value: JSON.stringify(value) });
  }
}
