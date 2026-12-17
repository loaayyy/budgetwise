import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { INCOME_TYPES, Income } from '../../../core/models';
import { IncomeService } from '../../../core/services/income.service';
import { NotifyService } from '../../../core/services/notify.service';
import { currentMonth, today } from '../../../core/utils/finance';

export interface IncomeDialogData {
  income?: Income; // given → Edit, missing → Add
  month?: string;
}

/** Add / Edit income dialog (Reactive Form). */
@Component({
  selector: 'app-income-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './income-dialog.component.html'
})
export class IncomeDialogComponent {
  form: FormGroup;
  types = INCOME_TYPES;
  isEdit: boolean;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private incomeService: IncomeService,
    private notify: NotifyService,
    private dialogRef: MatDialogRef<IncomeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: IncomeDialogData
  ) {
    const income = data.income;
    this.isEdit = !!income;
    // new income: today if we are on the current month, otherwise the 1st of the chosen month
    const defaultDate = !data.month || data.month === currentMonth() ? today() : `${data.month}-01`;
    this.form = this.fb.group({
      source: [income?.source ?? '', [Validators.required, Validators.maxLength(60)]],
      type: [income?.type ?? 'Salary', Validators.required],
      amount: [income?.amount ?? null, [Validators.required, Validators.min(1)]],
      date: [income?.date ?? defaultDate, Validators.required]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const value = this.form.value;
    const income: Income = {
      id: this.data.income?.id,
      source: value.source.trim(),
      type: value.type,
      amount: Number(value.amount),
      date: value.date
    };
    const request = this.isEdit ? this.incomeService.update(income) : this.incomeService.add(income);
    request.subscribe({
      next: () => {
        this.notify.success(this.isEdit ? 'Income updated' : 'Income saved');
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.notify.error('Could not save. Please try again.');
      }
    });
  }
}
