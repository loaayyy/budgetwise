import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { CATEGORIES, Expense, categoryInfo } from '../../../core/models';
import { BudgetService } from '../../../core/services/budget.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { NotifyService } from '../../../core/services/notify.service';
import { currentMonth, expensesForMonth, sum, totalLimit } from '../../../core/utils/finance';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ExpenseDialogComponent } from '../expense-dialog/expense-dialog.component';

/** Expenses page: month + category filters, totals and a table with Edit / Delete. */
@Component({
  selector: 'app-expense-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './expense-list.component.html'
})
export class ExpenseListComponent implements OnInit, OnDestroy {
  month = currentMonth();
  category = 'All';
  categories = CATEGORIES;
  categoryInfo = categoryInfo;

  rows: Expense[] = [];
  total = 0;
  recurringTotal = 0;
  budgetTotal = 0;
  budgetUsed = 0;
  loading = true;
  columns = ['category', 'description', 'date', 'recurring', 'amount', 'actions'];

  private all: Expense[] = [];
  private sub = new Subscription();

  constructor(
    private expenseService: ExpenseService,
    private budgetService: BudgetService,
    private dialog: MatDialog,
    private notify: NotifyService
  ) {}

  ngOnInit(): void {
    this.sub.add(this.expenseService.items$.subscribe(items => {
      this.all = items;
      this.refresh();
    }));
    this.expenseService.getAll().subscribe({
      next: () => this.loading = false,
      error: () => { this.loading = false; this.notify.error('Could not load your expenses.'); }
    });
    this.loadBudget();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onMonthChange(month: string): void {
    this.month = month;
    this.refresh();
    this.loadBudget();
  }

  onCategoryChange(category: string): void {
    this.category = category;
    this.refresh();
  }

  private loadBudget(): void {
    this.budgetService.getMonth(this.month).subscribe(limits => {
      this.budgetTotal = totalLimit(limits);
      this.refresh();
    });
  }

  private refresh(): void {
    const monthRows = expensesForMonth(this.all, this.month);
    this.rows = this.category === 'All' ? monthRows : monthRows.filter(e => e.category === this.category);
    this.total = sum(this.rows, e => e.amount);
    this.recurringTotal = sum(this.rows.filter(e => e.recurring), e => e.amount);
    const monthTotal = sum(monthRows, e => e.amount);
    this.budgetUsed = this.budgetTotal ? Math.round((monthTotal / this.budgetTotal) * 1000) / 10 : 0;
  }

  /** a repeated recurring expense is edited/deleted through its original record */
  private original(expense: Expense): Expense {
    return this.all.find(e => e.id === expense.id) ?? expense;
  }

  openAdd(): void {
    this.dialog.open(ExpenseDialogComponent, {
      width: '520px',
      data: { month: this.month, category: this.category === 'All' ? undefined : this.category }
    });
  }

  openEdit(expense: Expense): void {
    this.dialog.open(ExpenseDialogComponent, { width: '520px', data: { expense: this.original(expense) } });
  }

  confirmDelete(expense: Expense): void {
    const message = expense.recurring
      ? `“${expense.description}” is recurring. Deleting it removes it from every month. This can’t be undone.`
      : `Delete “${expense.description}”? This can’t be undone.`;
    this.dialog.open(ConfirmDialogComponent, { width: '420px', data: { title: 'Delete expense', message } })
      .afterClosed().subscribe(ok => {
        if (!ok || !expense.id) return;
        this.expenseService.delete(expense.id).subscribe({
          next: () => this.notify.success('Expense deleted'),
          error: () => this.notify.error('Could not delete. Please try again.')
        });
      });
  }
}
