import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  InfiniteScrollCustomEvent, IonButtons, IonCard, IonChip, IonContent, IonFab, IonFabButton, IonHeader, IonIcon,
  IonInfiniteScroll, IonInfiniteScrollContent, IonItem, IonLabel, IonList, IonMenuButton, IonRefresher,
  IonRefresherContent, IonSearchbar, IonSkeletonText, IonSpinner, IonThumbnail, IonTitle, IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { catchError, debounceTime, distinctUntilChanged, finalize, map, of, switchMap } from 'rxjs';
import { CATEGORY, PRIORITY, Report, ReportStatus, STATUS, STATUS_KEYS } from '../../core/models/report.model';
import { FeedbackService } from '../../core/services/feedback.service';
import { NetworkService } from '../../core/services/network.service';
import { ReportApiService } from '../../core/services/report-api.service';
import { ReportStore } from '../../core/services/report.store';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { OfflineBannerComponent } from '../../shared/offline-banner.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-reportes',
  templateUrl: './reportes.page.html',
  styleUrl: './reportes.page.scss',
  imports: [
    DatePipe, RouterLink, EmptyStateComponent, OfflineBannerComponent, StatusBadgeComponent,
    IonButtons, IonCard, IonChip, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonInfiniteScroll,
    IonInfiniteScrollContent, IonItem, IonLabel, IonList, IonMenuButton, IonRefresher, IonRefresherContent,
    IonSearchbar, IonSkeletonText, IonSpinner, IonThumbnail, IonTitle, IonToolbar,
  ],
})
export class ReportesPage {
  private readonly api = inject(ReportApiService);
  private readonly router = inject(Router);
  private readonly feedback = inject(FeedbackService);
  protected readonly network = inject(NetworkService);
  protected readonly store = inject(ReportStore);

  protected readonly categories = CATEGORY;
  protected readonly priorities = PRIORITY;
  protected readonly statuses = STATUS_KEYS.map((key) => ({ key, ...STATUS[key] }));
  protected readonly skeletons = [1, 2, 3, 4, 5];
  protected readonly searching = signal(false);
  protected readonly filtering = computed(() =>
    !!(this.store.search().trim() || this.store.statusFilter() || this.store.categoryFilter()));

  constructor() {
    // La lista local se filtra al instante; el servidor se consulta 350 ms después de la última
    // tecla, y switchMap cancela la consulta anterior si el usuario sigue escribiendo.
    toObservable(this.store.search).pipe(
      map((term) => term.trim()),
      debounceTime(350),
      distinctUntilChanged(),
      switchMap((term) => {
        if (term.length < 3 || !this.network.online()) return of([] as Report[]);
        this.searching.set(true);
        return this.api.list(1, 20, term).pipe(
          catchError(() => of([] as Report[])),
          finalize(() => this.searching.set(false)),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe((found) => this.store.addFound(found));
  }

  protected toggleStatus(status: ReportStatus): void {
    this.store.statusFilter.update((current) => (current === status ? null : status));
  }

  protected async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.sync();
    await event.target.complete();
  }

  protected async sync(): Promise<void> {
    if (!this.network.online()) {
      await this.feedback.toast('Sin conexión. Se muestran los datos guardados.', 'warning');
      return;
    }
    if (await this.store.sync(true)) await this.feedback.toast('Lista actualizada.');
    else await this.feedback.toast(this.store.error() ?? 'Quedan cambios por enviar.', 'warning');
  }

  protected async more(event: InfiniteScrollCustomEvent): Promise<void> {
    await this.store.loadMore();
    await event.target.complete();
  }

  protected newReport(): void {
    void this.router.navigateByUrl('/tabs/nuevo');
  }
}
