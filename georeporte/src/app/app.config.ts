import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeEsCl from '@angular/common/locales/es-CL';
import {
  ApplicationConfig, LOCALE_ID, inject, provideAppInitializer, provideZoneChangeDetection,
} from '@angular/core';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app.routes';
import { httpInterceptor } from './core/interceptors/http.interceptor';
import { NetworkService } from './core/services/network.service';
import { ReportStore } from './core/services/report.store';

registerLocaleData(localeEsCl);

export const appConfig: ApplicationConfig = {
  providers: [
    // Sin eventCoalescing: Ionic lee las clases de validación en el cuadro siguiente al evento.
    provideZoneChangeDetection(),
    { provide: LOCALE_ID, useValue: 'es-CL' },
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular({ backButtonText: 'Volver' }),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([httpInterceptor])),
    provideAppInitializer(async () => {
      const network = inject(NetworkService);
      const store = inject(ReportStore);
      await network.start();
      await store.start();
    }),
  ],
};
