import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then(() => {
    console.log('SW registrado');
  }).catch((err) => {
    console.log('Erro no SW:', err);
  });
}

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
