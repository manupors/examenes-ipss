import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonApp, IonBadge, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonMenu,
  IonMenuToggle, IonRouterOutlet, IonSpinner, IonTitle, IonToolbar,
} from '@ionic/angular/standalone';
import { CATEGORY, CATEGORY_KEYS, ReportCategory } from './core/models/report.model';
import { FeedbackService } from './core/services/feedback.service';
import { NetworkService } from './core/services/network.service';
import { ReportStore } from './core/services/report.store';
import { registerIcons } from './shared/icons';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [
    IonApp, IonBadge, IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonListHeader, IonMenu,
    IonMenuToggle, IonRouterOutlet, IonSpinner, IonTitle, IonToolbar,
  ],
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly feedback = inject(FeedbackService);
  protected readonly store = inject(ReportStore);
  protected readonly network = inject(NetworkService);
  protected readonly categories = CATEGORY_KEYS.map((key) => ({ key, ...CATEGORY[key] }));

  constructor() {
    registerIcons();
  }

  protected filter(category: ReportCategory | null): void {
    this.store.categoryFilter.set(category);
    void this.router.navigateByUrl('/tabs/reportes');
  }

  protected goSettings(): void {
    void this.router.navigateByUrl('/ajustes');
  }

  protected async syncNow(): Promise<void> {
    if (!this.network.online()) {
      await this.feedback.toast('Sin conexión. Los cambios se enviarán al recuperar internet.', 'warning');
      return;
    }
    const ok = await this.store.sync(true);
    await this.feedback.toast(
      ok ? 'Reportes sincronizados.' : (this.store.error() ?? 'Quedan cambios por enviar.'),
      ok ? 'success' : 'warning');
  }
}
