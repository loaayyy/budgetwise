import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { Income } from '../../../core/models';
import { IncomeService } from '../../../core/services/income.service';
import { NotifyService } from '../../../core/services/notify.service';
import { currentMonth, incomesForMonth, sum } from '../../../core/utils/finance';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { IncomeDialogComponent } from '../income-dialog/income-dialog.component';

/** Income page: month selector, totals and a table with Edit / Delete. */
@Component({
  selector: 'app-income-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './income-list.component.html'
})
export class IncomeListComponent implements OnInit, OnDestroy {
  month = currentMonth();
  rows: Income[] = [];
  total = 0;
  largest?: Income;
  loading = true;
  columns = ['source', 'type', 'date', 'amount', 'actions'];

  private all: Income[] = [];
  private sub = new Subscription();

  constructor(
    private incomeService: IncomeService,
    private dialog: MatDialog,
    private notify: NotifyService
  ) {}

  ngOnInit(): void {
    // the table updates automatically after add / edit / delete
    this.sub.add(this.incomeService.items$.subscribe(items => {
      this.all = items;
      this.refresh();
    }));
    this.incomeService.getAll().subscribe({
      next: () => this.loading = false,
      error: () => { this.loading = false; this.notify.error('Could not load your income.'); }
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onMonthChange(month: string): void {
    this.month = month;
    this.refresh();
  }

  private refresh(): void {
    this.rows = incomesForMonth(this.all, this.month);
    this.total = sum(this.rows, i => i.amount);
    this.largest = [...this.rows].sort((a, b) => b.amount - a.amount)[0];
  }

  openAdd(): void {
    this.dialog.open(IncomeDialogComponent, { width: '520px', data: { month: this.month } });
  }

  openEdit(income: Income): void {
    this.dialog.open(IncomeDialogComponent, { width: '520px', data: { income } });
  }

  confirmDelete(income: Income): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: { title: 'Delete income', message: `Delete “${income.source}”? This can’t be undone.` }
    }).afterClosed().subscribe(ok => {
      if (!ok || !income.id) return;
      this.incomeService.delete(income.id).subscribe({
        next: () => this.notify.success('Income deleted'),
        error: () => this.notify.error('Could not delete. Please try again.')
      });
    });
  }
}
