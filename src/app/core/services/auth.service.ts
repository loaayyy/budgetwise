import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, catchError, map, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthUser } from '../models';

/** What the Firebase Auth REST API sends back */
interface FirebaseAuthResponse {
  idToken: string;
  email: string;
  expiresIn: string;
  localId: string;
  displayName?: string;
}

const STORAGE_KEY = 'budgetwise_user';

/**
 * Registration, login, logout and auto-logout with Firebase Authentication (REST API).
 * The current user is kept in a BehaviorSubject so any component can react to it.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  readonly user$ = this.userSubject.asObservable();
  private logoutTimer?: ReturnType<typeof setTimeout>;

  constructor(private http: HttpClient, private router: Router) {}

  get user(): AuthUser | null {
    return this.userSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.userSubject.value !== null;
  }

  register(name: string, email: string, password: string): Observable<AuthUser> {
    const key = environment.firebase.apiKey;
    return this.http
      .post<FirebaseAuthResponse>(`${environment.firebase.authURL}:signUp?key=${key}`,
        { email, password, returnSecureToken: true })
      .pipe(
        // save the user's name on the Firebase account
        switchMap(res => this.http
          .post<Partial<FirebaseAuthResponse>>(`${environment.firebase.authURL}:update?key=${key}`,
            { idToken: res.idToken, displayName: name, returnSecureToken: true })
          .pipe(map(upd => ({
            ...res,
            displayName: name,
            idToken: upd.idToken ?? res.idToken,
            expiresIn: upd.expiresIn ?? res.expiresIn
          })))),
        map(res => this.handleAuth(res)),
        catchError(err => this.handleError(err))
      );
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.http
      .post<FirebaseAuthResponse>(
        `${environment.firebase.authURL}:signInWithPassword?key=${environment.firebase.apiKey}`,
        { email, password, returnSecureToken: true })
      .pipe(
        map(res => this.handleAuth(res)),
        catchError(err => this.handleError(err))
      );
  }

  /** Called once when the app starts: restores the user from localStorage. */
  autoLogin(): void {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const user: AuthUser = JSON.parse(saved);
    const remaining = user.expiresAt - Date.now();
    if (remaining <= 0) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    this.userSubject.next(user);
    this.autoLogout(remaining);
  }

  logout(): void {
    this.userSubject.next(null);
    localStorage.removeItem(STORAGE_KEY);
    if (this.logoutTimer) clearTimeout(this.logoutTimer);
    this.router.navigate(['/login']);
  }

  private autoLogout(ms: number): void {
    if (this.logoutTimer) clearTimeout(this.logoutTimer);
    this.logoutTimer = setTimeout(() => this.logout(), ms);
  }

  private handleAuth(res: FirebaseAuthResponse): AuthUser {
    const expiresInMs = Number(res.expiresIn) * 1000;
    const user: AuthUser = {
      uid: res.localId,
      email: res.email,
      name: res.displayName || res.email.split('@')[0],
      token: res.idToken,
      expiresAt: Date.now() + expiresInMs
    };
    this.userSubject.next(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    this.autoLogout(expiresInMs);
    return user;
  }

  /** Turns Firebase error codes into clear messages for the user. */
  private handleError(err: HttpErrorResponse): Observable<never> {
    const code: string = err?.error?.error?.message ?? '';
    let message = 'Something went wrong. Please check your connection and try again.';
    if (code.startsWith('EMAIL_EXISTS')) message = 'This email is already registered. Try logging in.';
    else if (code.startsWith('INVALID_LOGIN_CREDENTIALS') || code.startsWith('INVALID_PASSWORD')
      || code.startsWith('EMAIL_NOT_FOUND')) message = 'Wrong email or password.';
    else if (code.startsWith('WEAK_PASSWORD')) message = 'Password must be at least 6 characters.';
    else if (code.startsWith('INVALID_EMAIL')) message = 'Please enter a valid email address.';
    else if (code.startsWith('TOO_MANY_ATTEMPTS')) message = 'Too many attempts. Please wait a minute and try again.';
    else if (code.startsWith('USER_DISABLED')) message = 'This account has been disabled.';
    else if (code.includes('API key') || code.includes('API_KEY')) message = 'Firebase API key is not set correctly (see environment.ts).';
    return throwError(() => new Error(message));
  }
}
