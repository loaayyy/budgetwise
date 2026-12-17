import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Shared GET / POST / PUT / DELETE logic for a Firebase Realtime Database list
 * stored under users/{uid}/{path}. Income, Expense and Goal services extend it.
 * The list is kept in a BehaviorSubject, so pages update as soon as data changes.
 */
export abstract class CrudService<T extends { id?: string }> {
  protected itemsSubject = new BehaviorSubject<T[]>([]);
  readonly items$ = this.itemsSubject.asObservable();
  private loaded = false;

  protected constructor(protected http: HttpClient, protected auth: AuthService, private path: string) {
    // clear the cached data when the user logs out
    this.auth.user$.subscribe(user => {
      if (!user) {
        this.itemsSubject.next([]);
        this.loaded = false;
      }
    });
  }

  get items(): T[] {
    return this.itemsSubject.value;
  }

  protected url(id?: string): string {
    const uid = this.auth.user?.uid;
    return `${environment.firebase.databaseURL.replace(/\/$/, '')}/users/${uid}/${this.path}${id ? '/' + id : ''}.json`;
  }

  /** GET — loads the whole list once (use force = true to reload). */
  getAll(force = false): Observable<T[]> {
    if (this.loaded && !force) return of(this.items);
    return this.http.get<Record<string, T> | null>(this.url()).pipe(
      map(data => data ? Object.keys(data).map(id => ({ ...data[id], id })) : []),
      tap(items => {
        this.itemsSubject.next(items);
        this.loaded = true;
      })
    );
  }

  /** POST — Firebase creates the id and returns it as { name: id }. */
  add(item: T): Observable<T> {
    const body = this.toRecord(item);
    return this.http.post<{ name: string }>(this.url(), body).pipe(
      map(res => ({ ...body, id: res.name } as T)),
      tap(created => this.itemsSubject.next([...this.items, created]))
    );
  }

  /** PUT — replaces the record with the same id. */
  update(item: T): Observable<T> {
    const body = this.toRecord(item);
    return this.http.put<T>(this.url(item.id), body).pipe(
      map(() => ({ ...body, id: item.id } as T)),
      tap(saved => this.itemsSubject.next(this.items.map(i => i.id === saved.id ? saved : i)))
    );
  }

  /** DELETE */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.url(id)).pipe(
      tap(() => this.itemsSubject.next(this.items.filter(i => i.id !== id)))
    );
  }

  /** The object saved in Firebase (without the id, which is the key). */
  protected toRecord(item: T): T {
    const { id, ...record } = item;
    return record as T;
  }
}
