import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CATEGORIES, Expense } from '../../../core/models';
import { ExpenseService } from '../../../core/services/expense.service';
import { NotifyService } from '../../../core/services/notify.service';
import { currentMonth, today } from '../../../core/utils/finance';

export interface ExpenseDialogData {
  expense?: Expense; // given → Edit, missing → Add
  month?: string;
  category?: string;
}

/** Add / Edit expense dialog (Reactive Form + "recurring" toggle). */
@Component({
  selector: 'app-expense-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './expense-dialog.component.html'
})
export class ExpenseDialogComponent {
  form: FormGroup;
  categories = CATEGORIES;
  isEdit: boolean;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private notify: NotifyService,
    private dialogRef: MatDialogRef<ExpenseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ExpenseDialogData
  ) {
    const e = data.expense;
    this.isEdit = !!e;
    const defaultDate = !data.month || data.month === currentMonth() ? today() : `${data.month}-01`;
    this.form = this.fb.group({
      category: [e?.category ?? data.category ?? null, Validators.required],
      description: [e?.description ?? '', [Validators.required, Validators.maxLength(80)]],
      amount: [e?.amount ?? null, [Validators.required, Validators.min(1)]],
      date: [e?.date ?? defaultDate, Validators.required],
      recurring: [e?.recurring ?? false]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const v = this.form.value;
    const expense: Expense = {
      id: this.data.expense?.id,
      category: v.category,
      description: v.description.trim(),
      amount: Number(v.amount),
      date: v.date,
      recurring: !!v.recurring
    };
    const request = this.isEdit ? this.expenseService.update(expense) : this.expenseService.add(expense);
    request.subscribe({
      next: () => {
        this.notify.success(this.isEdit ? 'Expense updated' : 'Expense saved');
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.notify.error('Could not save. Please try again.');
      }
    });
  }
}
