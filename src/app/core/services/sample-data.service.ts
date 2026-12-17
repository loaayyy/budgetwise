import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BudgetLimits, Category, Expense, Goal, Income } from '../models';
import { addMonths, currentMonth } from '../utils/finance';
import { AuthService } from './auth.service';
import { BudgetService } from './budget.service';
import { ExpenseService } from './expense.service';
import { GoalService } from './goal.service';
import { IncomeService } from './income.service';

/**
 * Fills an EMPTY account with 6 months of example data (useful for the demo).
 * It is only offered on the dashboard when the account has no data yet.
 */
@Injectable({ providedIn: 'root' })
export class SampleDataService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private incomeService: IncomeService,
    private expenseService: ExpenseService,
    private goalService: GoalService,
    private budgetService: BudgetService
  ) {}

  load(): Observable<unknown> {
    const base = `${environment.firebase.databaseURL.replace(/\/$/, '')}/users/${this.auth.user?.uid}`;
    const now = currentMonth();
    const m = (n: number) => addMonths(now, n);
    const d = (month: string, day: number) => `${month}-${String(day).padStart(2, '0')}`;

    // ----- Income: salary every month + freelance work -----
    const incomes: Income[] = [];
    const freelance = [1500, 3000, 1800, 4400, 2600];
    for (let i = -5; i <= -1; i++) {
      incomes.push({ source: 'Salary — Monthly', type: 'Salary', amount: 18000, date: d(m(i), 1) });
      incomes.push({ source: 'Freelance project', type: 'Freelance', amount: freelance[i + 5], date: d(m(i), 15) });
    }
    incomes.push(
      { source: 'Salary — Monthly', type: 'Salary', amount: 18000, date: d(now, 1) },
      { source: 'Freelance — Logo design', type: 'Freelance', amount: 2500, date: d(now, 6) },
      { source: 'Freelance — Website', type: 'Freelance', amount: 2000, date: d(now, 18) },
      { source: 'Stock dividends', type: 'Investments', amount: 650, date: d(now, 20) }
    );

    // ----- Expenses: 5 recurring bills (repeat every month) + daily spending -----
    const expenses: Expense[] = [
      { category: 'Housing', description: 'Apartment rent', amount: 7000, date: d(m(-5), 1), recurring: true },
      { category: 'Utilities', description: 'Electricity bill', amount: 620, date: d(m(-5), 5), recurring: true },
      { category: 'Utilities', description: 'Internet — WE', amount: 450, date: d(m(-5), 8), recurring: true },
      { category: 'Health', description: 'Gym membership', amount: 900, date: d(m(-5), 15), recurring: true },
      { category: 'Entertainment', description: 'Netflix subscription', amount: 240, date: d(m(-5), 16), recurring: true }
    ];
    const monthly: [Category, string, number[]][] = [
      ['Food', 'Groceries', [2200, 2600, 2100, 2700, 2400]],
      ['Transport', 'Fuel and rides', [1300, 1500, 1200, 1700, 1400]],
      ['Shopping', 'Clothes and gadgets', [990, 2890, 890, 2690, 1590]],
      ['Entertainment', 'Cinema and outings', [500, 600, 500, 800, 600]]
    ];
    monthly.forEach(([category, description, amounts]) => {
      amounts.forEach((amount, i) => expenses.push(
        { category, description, amount, date: d(m(i - 5), 10 + i), recurring: false }));
    });
    expenses.push(
      { category: 'Food', description: 'Groceries — Carrefour', amount: 1850, date: d(now, 3), recurring: false },
      { category: 'Transport', description: 'Uber rides', amount: 480, date: d(now, 7), recurring: false },
      { category: 'Food', description: 'Dinner with friends', amount: 760, date: d(now, 12), recurring: false },
      { category: 'Shopping', description: 'Wireless headphones', amount: 2300, date: d(now, 14), recurring: false },
      { category: 'Transport', description: 'Fuel', amount: 1100, date: d(now, 16), recurring: false }
    );

    // ----- Budgets for this month and last month -----
    const limits: BudgetLimits = {
      Housing: 7000, Food: 3000, Transport: 2000, Utilities: 1500,
      Shopping: 2000, Health: 1200, Entertainment: 600
    };

    // ----- Goals -----
    const goals: Goal[] = [
      { title: 'Summer vacation — Sahel', type: 'Saving', target: 25000, saved: 16250, deadline: d(m(6), 28) },
      { title: 'Pay off credit card', type: 'Debt', target: 12000, saved: 9600, deadline: d(m(3), 28) },
      { title: 'Emergency fund', type: 'Saving', target: 60000, saved: 21000, deadline: d(m(12), 28) },
      { title: 'New laptop', type: 'Saving', target: 45000, saved: 45000, deadline: d(m(-1), 28) }
    ];

    // One PUT per list (keys like "sample-01" become the ids)
    const asObject = <T>(items: T[], prefix: string) =>
      Object.fromEntries(items.map((item, i) => [`${prefix}-${String(i + 1).padStart(2, '0')}`, item]));

    return forkJoin([
      this.http.put(`${base}/incomes.json`, asObject(incomes, 'sample-income')),
      this.http.put(`${base}/expenses.json`, asObject(expenses, 'sample-expense')),
      this.http.put(`${base}/goals.json`, asObject(goals, 'sample-goal')),
      this.http.put(`${base}/budgets.json`, { [now]: limits, [m(-1)]: limits })
    ]).pipe(
      switchMap(() => {
        this.budgetService.clearCache();
        return forkJoin([
          this.incomeService.getAll(true),
          this.expenseService.getAll(true),
          this.goalService.getAll(true)
        ]);
      })
    );
  }
}
