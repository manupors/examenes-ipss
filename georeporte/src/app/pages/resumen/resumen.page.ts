import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButtons, IonCard, IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonMenuButton,
  IonProgressBar, IonRow, IonTitle, IonToolbar,
} from '@ionic/angular/standalone';
import { CATEGORY, CATEGORY_KEYS, ReportCategory, ReportStatus, STATUS, STATUS_KEYS } from '../../core/models/report.model';
import { ReportStore } from '../../core/services/report.store';
import { OfflineBannerComponent } from '../../shared/offline-banner.component';

@Component({
  selector: 'app-resumen',
  imports: [
    DatePipe, OfflineBannerComponent, IonButtons, IonCard, IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonItem,
    IonLabel, IonList, IonMenuButton, IonProgressBar, IonRow, IonTitle, IonToolbar,
  ],
  template: `
    <ion-header><ion-toolbar color="primary">
      <ion-buttons slot="start"><ion-menu-button aria-label="Abrir menú" /></ion-buttons>
      <ion-title>Resumen</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <app-offline-banner />
      <h2 class="section">Por estado</h2>
      <ion-grid><ion-row>
        @for (s of byStatus(); track s.key) {
          <ion-col size="4">
            <ion-card button [class]="'tile ' + s.key" (click)="openStatus(s.key)">
              <div class="tile-body"><ion-icon [name]="s.icon" aria-hidden="true" /><strong>{{ s.count }}</strong><span>{{ s.label }}</span></div>
            </ion-card>
          </ion-col>
        }
      </ion-row></ion-grid>
      <h2 class="section">Por categoría</h2>
      <ion-card><ion-list lines="none">
        @for (c of byCategory(); track c.key) {
          <ion-item button [detail]="false" (click)="openCategory(c.key)">
            <ion-icon slot="start" [name]="c.icon" color="primary" aria-hidden="true" />
            <ion-label>{{ c.label }}<ion-progress-bar [value]="c.count / max()" /></ion-label>
            <strong slot="end">{{ c.count }}</strong>
          </ion-item>
        }
      </ion-list></ion-card>
      <p class="note">
        Considera los {{ store.reports().length }} reportes cargados en este teléfono.
        @if (store.lastSync(); as at) { Última sincronización: {{ at | date: "d MMM, HH:mm" }}. }
      </p>
    </ion-content>
  `,
  styles: `
    ion-grid { padding: 0 10px; }
    .tile { margin: 4px; }
    .tile-body { padding: 14px 2px; display: grid; justify-items: center; gap: 2px; text-align: center; font-size: .8rem; line-height: 1.2; }
    .tile strong { font-size: 1.9rem; line-height: 1.15; }
    .tile ion-icon { font-size: 22px; }
    ion-progress-bar { margin-top: 8px; height: 6px; border-radius: 3px; }
  `,
})
export class ResumenPage {
  private readonly router = inject(Router);
  protected readonly store = inject(ReportStore);

  protected readonly byStatus = computed(() => STATUS_KEYS.map((key) => ({
    key, ...STATUS[key], count: this.store.reports().filter((r) => r.status === key).length,
  })));
  protected readonly byCategory = computed(() => CATEGORY_KEYS.map((key) => ({
    key, ...CATEGORY[key], count: this.store.reports().filter((r) => r.category === key).length,
  })).sort((a, b) => b.count - a.count));
  protected readonly max = computed(() => Math.max(1, ...this.byCategory().map((c) => c.count)));

  protected openStatus(status: ReportStatus): void {
    this.store.clearFilters();
    this.store.statusFilter.set(status);
    void this.router.navigateByUrl('/tabs/reportes');
  }

  protected openCategory(category: ReportCategory): void {
    this.store.clearFilters();
    this.store.categoryFilter.set(category);
    void this.router.navigateByUrl('/tabs/reportes');
  }
}
