import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BudgetLimits } from '../models';
import { AuthService } from './auth.service';

/**
 * Monthly budgets: users/{uid}/budgets/{YYYY-MM} = { Housing: 7000, Food: 3000, ... }
 */
@Injectable({ providedIn: 'root' })
export class BudgetService {
  private cache: Record<string, BudgetLimits> = {};

  constructor(private http: HttpClient, private auth: AuthService) {
    this.auth.user$.subscribe(user => { if (!user) this.cache = {}; });
  }

  private url(month: string): string {
    return `${environment.firebase.databaseURL.replace(/\/$/, '')}/users/${this.auth.user?.uid}/budgets/${month}.json`;
  }

  /** GET the limits of one month */
  getMonth(month: string, force = false): Observable<BudgetLimits> {
    if (this.cache[month] && !force) return of(this.cache[month]);
    return this.http.get<BudgetLimits | null>(this.url(month)).pipe(
      map(data => data ?? {}),
      tap(limits => this.cache[month] = limits)
    );
  }

  /** PUT — creates or replaces the budget of one month */
  saveMonth(month: string, limits: BudgetLimits): Observable<BudgetLimits> {
    return this.http.put<BudgetLimits>(this.url(month), limits).pipe(
      map(() => limits),
      tap(() => this.cache[month] = limits)
    );
  }

  /** DELETE the budget of one month */
  deleteMonth(month: string): Observable<void> {
    return this.http.delete<void>(this.url(month)).pipe(
      tap(() => this.cache[month] = {})
    );
  }

  clearCache(): void {
    this.cache = {};
  }
}
