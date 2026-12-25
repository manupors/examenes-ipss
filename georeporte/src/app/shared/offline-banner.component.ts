import { Component, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { NetworkService } from '../core/services/network.service';
import { ReportStore } from '../core/services/report.store';

@Component({
  selector: 'app-offline-banner',
  imports: [IonIcon],
  template: `
    @if (!network.online()) {
      <div class="offline-banner" role="status">
        <ion-icon name="cloud-offline-outline" aria-hidden="true" />
        <span>Sin conexión. Puede seguir reportando
          @if (store.pendingCount(); as n) { ({{ n }} por enviar) }</span>
      </div>
    }
  `,
})
export class OfflineBannerComponent {
  protected readonly network = inject(NetworkService);
  protected readonly store = inject(ReportStore);
}
