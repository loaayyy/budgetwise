import { Injectable, Injector } from '@angular/core';
import {
  HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './services/auth.service';

/**
 * Adds the user's token (?auth=...) to every request sent to the Realtime Database,
 * and logs the user out if Firebase says the token is no longer valid (401).
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  // Injector is used (instead of AuthService directly) to avoid a circular dependency:
  // AuthService → HttpClient → interceptors → AuthService
  constructor(private injector: Injector) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const auth = this.injector.get(AuthService);
    const user = auth.user;
    if (!user || !req.url.startsWith(environment.firebase.databaseURL.replace(/\/$/, ''))) {
      return next.handle(req);
    }
    const authReq = req.clone({ params: req.params.set('auth', user.token) });
    return next.handle(authReq).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) auth.logout();
        return throwError(() => err);
      })
    );
  }
}
