import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/* Arrancamos el componente raíz con la configuración global de la app. */
bootstrapApplication(App, appConfig).catch((err) => console.error(err));