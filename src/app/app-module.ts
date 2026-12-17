import { NgModule, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';

import { AppRoutingModule } from './app-routing-module';
import { SharedModule } from './shared/shared-module';
import { App } from './app';
import { ShellComponent } from './layout/shell/shell.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { AuthInterceptor } from './core/auth.interceptor';
import { AuthService } from './core/services/auth.service';

@NgModule({
  declarations: [App, ShellComponent, LoginComponent, RegisterComponent],
  imports: [BrowserModule, AppRoutingModule, SharedModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    // HttpClient + our interceptor that adds the Firebase token to database requests
    provideHttpClient(withInterceptorsFromDi()),
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    // restore the logged-in user (if any) before the first page opens
    provideAppInitializer(() => inject(AuthService).autoLogin()),
    // all Material form fields use the "outline" look from the design
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline', subscriptSizing: 'dynamic' } },
    // dialogs never wider than the screen (mobile)
    { provide: MAT_DIALOG_DEFAULT_OPTIONS, useValue: { maxWidth: '95vw', hasBackdrop: true, autoFocus: 'first-tabbable' } }
  ],
  bootstrap: [App]
})
export class AppModule {}
