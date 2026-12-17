import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Income } from '../models';
import { AuthService } from './auth.service';
import { CrudService } from './crud.service';

/** Income records: users/{uid}/incomes (GET, POST, PUT, DELETE from CrudService) */
@Injectable({ providedIn: 'root' })
export class IncomeService extends CrudService<Income> {
  constructor(http: HttpClient, auth: AuthService) {
    super(http, auth, 'incomes');
  }
}
