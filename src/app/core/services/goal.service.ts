import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Goal } from '../models';
import { AuthService } from './auth.service';
import { CrudService } from './crud.service';

/** Saving and debt goals: users/{uid}/goals (GET, POST, PUT, DELETE from CrudService) */
@Injectable({ providedIn: 'root' })
export class GoalService extends CrudService<Goal> {
  constructor(http: HttpClient, auth: AuthService) {
    super(http, auth, 'goals');
  }

  /** "Add amount" button → PUT with the new saved total */
  addAmount(goal: Goal, amount: number): Observable<Goal> {
    return this.update({ ...goal, saved: Number(goal.saved) + Number(amount) });
  }
}
