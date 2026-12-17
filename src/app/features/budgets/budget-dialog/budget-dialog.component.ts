import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import {
  AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, Validators
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BudgetLimits, CATEGORIES, Category } from '../../../core/models';
import { BudgetService } from '../../../core/services/budget.service';
import { NotifyService } from '../../../core/services/notify.service';

export interface BudgetDialogData {
  month: string;
  limits: BudgetLimits;
}

/** Custom validator: at least one category must have a limit above 0. */
function atLeastOneLimit(control: AbstractControl): ValidationErrors | null {
  const rows = (control as FormArray).value as { limit: number | null }[];
  return rows.some(r => Number(r.limit) > 0) ? null : { noLimit: true };
}

/** Create / Edit the monthly budget: one limit per category (FormArray). */
@Component({
  selector: 'app-budget-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './budget-dialog.component.html',
  styleUrl: './budget-dialog.component.scss'
})
export class BudgetDialogComponent {
  form: FormGroup;
  categories = CATEGORIES;
  isEdit: boolean;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private budgetService: BudgetService,
    private notify: NotifyService,
    private dialogRef: MatDialogRef<BudgetDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BudgetDialogData
  ) {
    this.isEdit = Object.keys(data.limits).length > 0;
    this.form = this.fb.group({
      rows: this.fb.array(
        CATEGORIES.map(c => this.fb.group({
          category: [c.name],
          limit: [data.limits[c.name] ?? null, [Validators.min(0), Validators.max(10000000)]]
        })),
        atLeastOneLimit
      )
    });
  }

  get rows(): FormArray {
    return this.form.get('rows') as FormArray;
  }

  get total(): number {
    return this.rows.value.reduce((t: number, r: { limit: number | null }) => t + (Number(r.limit) || 0), 0);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const limits: BudgetLimits = {};
    this.rows.value.forEach((r: { category: Category; limit: number | null }) => {
      if (Number(r.limit) > 0) limits[r.category] = Number(r.limit);
    });
    this.budgetService.saveMonth(this.data.month, limits).subscribe({
      next: () => {
        this.notify.success('Budget saved');
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.notify.error('Could not save the budget. Please try again.');
      }
    });
  }
}
