import { Component, computed, input } from '@angular/core';
import { IonBadge, IonIcon } from '@ionic/angular/standalone';
import { ReportStatus, STATUS, SyncState } from '../core/models/report.model';

/** Estado del reporte. Combina color, icono y texto para no depender solo del color. */
@Component({
  selector: 'app-status-badge',
  imports: [IonBadge, IonIcon],
  template: `
    <ion-badge [class]="'status ' + status()">
      <ion-icon [name]="info().icon" aria-hidden="true" /> {{ info().label }}
    </ion-badge>
    @if (sync() === 'pending') {
      <ion-badge class="status offline"><ion-icon name="cloud-offline-outline" aria-hidden="true" /> Por enviar</ion-badge>
    } @else if (sync() === 'error') {
      <ion-badge class="status rejected"><ion-icon name="alert-circle-outline" aria-hidden="true" /> No enviado</ion-badge>
    }
  `,
  styles: `:host { display: inline-flex; flex-wrap: wrap; gap: 6px; }`,
})
export class StatusBadgeComponent {
  readonly status = input.required<ReportStatus>();
  readonly sync = input<SyncState>('synced');
  protected readonly info = computed(() => STATUS[this.status()]);
}
