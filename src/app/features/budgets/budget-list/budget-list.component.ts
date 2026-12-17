import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { BudgetLimits, CATEGORIES, CategoryInfo, Expense } from '../../../core/models';
import { BudgetService } from '../../../core/services/budget.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { NotifyService } from '../../../core/services/notify.service';
import {
  budgetStatus, currentMonth, expensesForMonth, spentByCategory, sum, totalLimit
} from '../../../core/utils/finance';
import { BudgetDialogComponent } from '../budget-dialog/budget-dialog.component';

export interface BudgetCard {
  info: CategoryInfo;
  limit: number;
  spent: number;
  percent: number;
  remaining: number;
  status: { label: string; badge: string };
}

/** Budgets page: total / spent / remaining and one card per category with a coloured progress bar. */
@Component({
  selector: 'app-budget-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './budget-list.component.html',
  styleUrl: './budget-list.component.scss'
})
export class BudgetListComponent implements OnInit, OnDestroy {
  month = currentMonth();
  limits: BudgetLimits = {};
  cards: BudgetCard[] = [];
  totalBudget = 0;
  totalSpent = 0;
  loading = true;

  private expenses: Expense[] = [];
  private sub = new Subscription();

  constructor(
    private budgetService: BudgetService,
    private expenseService: ExpenseService,
    private dialog: MatDialog,
    private notify: NotifyService
  ) {}

  ngOnInit(): void {
    this.sub.add(this.expenseService.items$.subscribe(items => {
      this.expenses = items;
      this.buildCards();
    }));
    this.expenseService.getAll().subscribe({ error: () => this.notify.error('Could not load your expenses.') });
    this.loadBudget();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onMonthChange(month: string): void {
    this.month = month;
    this.loadBudget();
  }

  private loadBudget(): void {
    this.loading = true;
    this.budgetService.getMonth(this.month).subscribe({
      next: limits => {
        this.limits = limits;
        this.loading = false;
        this.buildCards();
      },
      error: () => {
        this.loading = false;
        this.notify.error('Could not load the budget.');
      }
    });
  }

  get hasBudget(): boolean {
    return this.totalBudget > 0;
  }

  private buildCards(): void {
    const monthExpenses = expensesForMonth(this.expenses, this.month);
    const spent = spentByCategory(monthExpenses);
    this.totalBudget = totalLimit(this.limits);
    this.totalSpent = sum(monthExpenses, e => e.amount);
    this.cards = CATEGORIES
      .filter(c => (this.limits[c.name] ?? 0) > 0 || spent[c.name] > 0)
      .map(info => {
        const limit = this.limits[info.name] ?? 0;
        const used = spent[info.name];
        const percent = limit > 0 ? Math.round((used / limit) * 100) : (used > 0 ? 101 : 0);
        return {
          info, limit, spent: used, percent,
          remaining: limit - used,
          status: limit > 0 ? budgetStatus(percent) : { label: 'No limit set', badge: 'badge-neutral' }
        };
      });
  }

  openEditor(): void {
    this.dialog.open(BudgetDialogComponent, {
      width: '560px',
      data: { month: this.month, limits: this.limits }
    }).afterClosed().subscribe(saved => {
      if (saved) this.loadBudget();
    });
  }
}
