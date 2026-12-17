import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Goal } from '../../../core/models';
import { GoalService } from '../../../core/services/goal.service';
import { NotifyService } from '../../../core/services/notify.service';

/** "Add amount" to a saving goal (or a payment to a debt). */
@Component({
  selector: 'app-add-amount-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <h2 mat-dialog-title>{{ data.goal.type === 'Debt' ? 'Add payment' : 'Add amount' }}</h2>
    <mat-dialog-content>
      <form class="dialog-form" [formGroup]="form" (ngSubmit)="save()" id="amountForm" novalidate>
        <p class="muted" style="margin-bottom: 12px">
          {{ data.goal.title }} · {{ data.goal.saved | egp }} of {{ data.goal.target | egp }}
          ({{ remaining | egp }} left)
        </p>
        <mat-form-field>
          <mat-label>Amount (EGP)</mat-label>
          <input matInput type="number" min="1" formControlName="amount" placeholder="0" cdkFocusInitial>
          <mat-error *ngIf="form.get('amount')?.hasError('required')">Amount is required</mat-error>
          <mat-error *ngIf="form.get('amount')?.hasError('min')">Amount must be more than 0</mat-error>
          <mat-error *ngIf="form.get('amount')?.hasError('max')">Only {{ remaining | egp }} left to reach the target</mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close type="button">Cancel</button>
      <button mat-flat-button type="submit" form="amountForm" [disabled]="saving">{{ saving ? 'Saving…' : 'Add' }}</button>
    </mat-dialog-actions>
  `
})
export class AddAmountDialogComponent {
  form: FormGroup;
  remaining: number;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private goalService: GoalService,
    private notify: NotifyService,
    private dialogRef: MatDialogRef<AddAmountDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { goal: Goal }
  ) {
    this.remaining = Math.max(0, data.goal.target - data.goal.saved);
    this.form = this.fb.group({
      amount: [null, [Validators.required, Validators.min(1), Validators.max(this.remaining)]]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const amount = Number(this.form.value.amount);
    this.goalService.addAmount(this.data.goal, amount).subscribe({
      next: () => {
        this.notify.success(`EGP ${amount.toLocaleString('en-US')} added to “${this.data.goal.title}”`);
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.notify.error('Could not save. Please try again.');
      }
    });
  }
}
