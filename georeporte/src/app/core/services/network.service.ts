import { Injectable, NgZone, inject, signal } from '@angular/core';
import { Network } from '@capacitor/network';

/** Estado de conectividad como signal. */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  private readonly zone = inject(NgZone);
  private readonly state = signal(true);
  readonly online = this.state.asReadonly();

  async start(): Promise<void> {
    this.state.set((await Network.getStatus()).connected);
    await Network.addListener('networkStatusChange', ({ connected }) =>
      this.zone.run(() => this.state.set(connected)));
  }
}
