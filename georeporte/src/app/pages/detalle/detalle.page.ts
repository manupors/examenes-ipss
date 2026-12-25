import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton, IonButton, IonButtons, IonCard, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList,
  IonSegment, IonSegmentButton, IonTitle, IonToolbar, ViewWillEnter,
} from '@ionic/angular/standalone';
import { CATEGORY, PRIORITY, ReportStatus, STATUS, STATUS_KEYS } from '../../core/models/report.model';
import { FeedbackService } from '../../core/services/feedback.service';
import { ReportStore } from '../../core/services/report.store';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { OfflineBannerComponent } from '../../shared/offline-banner.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  styleUrl: './detalle.page.scss',
  imports: [
    DatePipe, RouterLink, EmptyStateComponent, OfflineBannerComponent, StatusBadgeComponent, IonBackButton, IonButton,
    IonButtons, IonCard, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonSegment, IonSegmentButton,
    IonTitle, IonToolbar,
  ],
})
export class DetallePage implements ViewWillEnter {
  /** Parámetro :id de la ruta. */
  readonly id = input.required<string>();

  private readonly store = inject(ReportStore);
  private readonly feedback = inject(FeedbackService);
  protected readonly router = inject(Router);

  protected readonly report = computed(() => this.store.reports().find((r) => r.id === this.id()));
  protected readonly photo = signal<string | null>(null);
  protected readonly mapUrl = computed(() => {
    const p = this.report()?.location;
    return p ? `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=18/${p.lat}/${p.lng}` : null;
  });
  protected readonly categories = CATEGORY;
  protected readonly priorities = PRIORITY;
  protected readonly statuses = STATUS_KEYS.map((key) => ({ key, ...STATUS[key] }));

  async ionViewWillEnter(): Promise<void> {
    this.photo.set((await this.store.photo(this.id())) ?? this.report()?.thumb ?? null);
  }

  protected async changeStatus(value: unknown): Promise<void> {
    const status = value as ReportStatus;
    if (!this.report() || this.report()!.status === status) return;
    await this.store.update(this.id(), { status });
    await this.feedback.toast(`Estado: ${STATUS[status].label}.`);
  }

  protected async remove(): Promise<void> {
    const report = this.report();
    if (!report || !(await this.feedback.confirmDelete(report.title))) return;
    await this.store.remove(report.id);
    await this.router.navigateByUrl('/tabs/reportes');
    await this.feedback.toast('Reporte eliminado.');
  }
}
