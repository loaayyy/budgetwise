import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Goal } from '../../../core/models';
import { GoalService } from '../../../core/services/goal.service';
import { NotifyService } from '../../../core/services/notify.service';

export interface GoalDialogData {
  goal?: Goal; // given → Edit, missing → New
}

/** Custom validator on the whole form: "saved so far" can't be more than the target. */
function savedNotAboveTarget(group: AbstractControl): ValidationErrors | null {
  const target = Number(group.get('target')?.value);
  const saved = Number(group.get('saved')?.value);
  return target > 0 && saved > target ? { savedAboveTarget: true } : null;
}

/** New / Edit goal dialog. */
@Component({
  selector: 'app-goal-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './goal-dialog.component.html'
})
export class GoalDialogComponent {
  form: FormGroup;
  isEdit: boolean;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private goalService: GoalService,
    private notify: NotifyService,
    private dialogRef: MatDialogRef<GoalDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: GoalDialogData
  ) {
    const g = data.goal;
    this.isEdit = !!g;
    this.form = this.fb.group({
      title: [g?.title ?? '', [Validators.required, Validators.maxLength(60)]],
      type: [g?.type ?? 'Saving', Validators.required],
      target: [g?.target ?? null, [Validators.required, Validators.min(1)]],
      saved: [g?.saved ?? 0, [Validators.required, Validators.min(0)]],
      deadline: [g?.deadline ?? '', Validators.required]
    }, { validators: savedNotAboveTarget });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const v = this.form.value;
    const goal: Goal = {
      id: this.data.goal?.id,
      title: v.title.trim(),
      type: v.type,
      target: Number(v.target),
      saved: Number(v.saved),
      deadline: v.deadline
    };
    const request = this.isEdit ? this.goalService.update(goal) : this.goalService.add(goal);
    request.subscribe({
      next: () => {
        this.notify.success(this.isEdit ? 'Goal updated' : 'Goal saved');
        this.dialogRef.close(true);
      },
      error: () => {
        this.saving = false;
        this.notify.error('Could not save. Please try again.');
      }
    });
  }
}
