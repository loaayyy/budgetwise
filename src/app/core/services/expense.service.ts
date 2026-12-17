import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Expense } from '../models';
import { AuthService } from './auth.service';
import { CrudService } from './crud.service';

/** Expense records: users/{uid}/expenses (GET, POST, PUT, DELETE from CrudService) */
@Injectable({ providedIn: 'root' })
export class ExpenseService extends CrudService<Expense> {
  constructor(http: HttpClient, auth: AuthService) {
    super(http, auth, 'expenses');
  }

  /** "repeated" is only used on screen, so it is not saved in Firebase. */
  protected override toRecord(item: Expense): Expense {
    const { id, repeated, ...record } = item;
    return record as Expense;
  }
}
