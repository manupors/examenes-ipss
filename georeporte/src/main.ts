import { bootstrapApplication } from '@angular/platform-browser';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Interfaz de cámara para el navegador; en Android e iOS se usa la nativa.
defineCustomElements(window);

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));
