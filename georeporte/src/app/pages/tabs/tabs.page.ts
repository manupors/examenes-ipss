import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';

@Component({
  selector: 'app-tabs',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="reportes"><ion-icon name="list-outline" aria-hidden="true" /><ion-label>Reportes</ion-label></ion-tab-button>
        <ion-tab-button tab="nuevo"><ion-icon name="add-circle-outline" aria-hidden="true" /><ion-label>Nuevo</ion-label></ion-tab-button>
        <ion-tab-button tab="resumen"><ion-icon name="bar-chart-outline" aria-hidden="true" /><ion-label>Resumen</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {}
