import { provideZoneChangeDetection } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';

platformBrowser()
  .bootstrapModule(AppModule, {
    // zone.js: the screen updates automatically after HTTP responses, timers and events (like in the labs)
    applicationProviders: [provideZoneChangeDetection({ eventCoalescing: true })]
  })
  .catch(err => console.error(err));
