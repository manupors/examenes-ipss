import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  IonBackButton, IonButtons, IonCard, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonNote, IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { environment } from '../../../environments/environment';
import { NetworkMetricsService } from '../../core/services/network-metrics.service';
import { NetworkService } from '../../core/services/network.service';
import { ReportStore } from '../../core/services/report.store';

@Component({
  selector: 'app-ajustes',
  imports: [
    DatePipe, IonBackButton, IonButtons, IonCard, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonNote,
    IonTitle, IonToolbar,
  ],
  template: `
    <ion-header><ion-toolbar color="primary">
      <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/reportes" /></ion-buttons>
      <ion-title>Estado y ajustes</ion-title>
    </ion-toolbar></ion-header>
    <ion-content>
      <h2 class="section">Conexión y datos</h2>
      <ion-card><ion-list lines="inset">
        <ion-item><ion-label>Conexión</ion-label><ion-note slot="end">{{ network.online() ? 'En línea' : 'Sin conexión' }}</ion-note></ion-item>
        <ion-item><ion-label>Guardados en el teléfono</ion-label><ion-note slot="end">{{ store.reports().length }}</ion-note></ion-item>
        <ion-item><ion-label>Cambios por enviar</ion-label><ion-note slot="end">{{ store.pendingCount() }}</ion-note></ion-item>
        <ion-item><ion-label>Última sincronización</ion-label>
          <ion-note slot="end">{{ store.lastSync() ? (store.lastSync() | date: "d MMM, HH:mm") : 'Nunca' }}</ion-note></ion-item>
        <ion-item><ion-label class="ion-text-wrap">Servidor de reportes<p>{{ apiUrl }}</p></ion-label></ion-item>
      </ion-list></ion-card>

      <h2 class="section">Solicitudes recientes</h2>
      <p class="note">Tiempo medio de respuesta: {{ metrics.averageMs() }} ms</p>
      <ion-card><ion-list lines="inset">
        @for (m of metrics.entries(); track $index) {
          <ion-item>
            <ion-label class="ion-text-wrap"><strong>{{ m.method }}</strong> {{ m.host }}<p class="path">{{ m.path }}</p></ion-label>
            <ion-note slot="end" class="ion-text-right">{{ m.status }}<br />{{ m.ms }} ms
              @if (m.attempts > 1) { <br />{{ m.attempts }} intentos }</ion-note>
          </ion-item>
        } @empty {
          <ion-item><ion-icon slot="start" name="sync-outline" aria-hidden="true" /><ion-label>Aún no hay solicitudes en esta sesión.</ion-label></ion-item>
        }
      </ion-list></ion-card>
    </ion-content>
  `,
  styles: `.path { overflow-wrap: anywhere; } ion-note { font-size: .9rem; }`,
})
export class AjustesPage {
  protected readonly store = inject(ReportStore);
  protected readonly network = inject(NetworkService);
  protected readonly metrics = inject(NetworkMetricsService);
  protected readonly apiUrl = environment.reportsApi.url;
}
