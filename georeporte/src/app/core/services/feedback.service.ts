import { Injectable, inject } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/standalone';

/** Mensajes al usuario con un estilo único en toda la app. */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly toasts = inject(ToastController);
  private readonly alerts = inject(AlertController);

  async toast(message: string, tone: 'success' | 'warning' | 'danger' = 'success'): Promise<void> {
    const icon = { success: 'checkmark-circle-outline', warning: 'alert-circle-outline', danger: 'close-circle-outline' }[tone];
    const toast = await this.toasts.create({
      message, icon, duration: 2800, position: 'top', cssClass: `toast-${tone}`,
      buttons: [{ text: 'Cerrar', role: 'cancel' }],
    });
    await toast.present();
  }

  async confirmDelete(title: string): Promise<boolean> {
    const alert = await this.alerts.create({
      header: '¿Eliminar este reporte?',
      message: `«${title}» se borrará del teléfono y del servidor. Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', role: 'destructive', cssClass: 'alert-danger' },
      ],
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'destructive';
  }
}
