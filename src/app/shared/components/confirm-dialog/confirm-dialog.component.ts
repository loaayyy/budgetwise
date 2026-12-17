import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
}

/**
 * "Are you sure?" dialog before deleting. Returns true when the user confirms:
 *   dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe(ok => ...)
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <h2 mat-dialog-title class="title">
      <span class="icon"><mat-icon>warning</mat-icon></span>{{ data.title }}
    </h2>
    <mat-dialog-content><p class="message">{{ data.message }}</p></mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button [mat-dialog-close]="false">Cancel</button>
      <button mat-flat-button class="danger" [mat-dialog-close]="true">{{ data.confirmText || 'Delete' }}</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .title { display: flex !important; align-items: center; gap: 12px; }
    .icon { width: 36px; height: 36px; border-radius: 50%; background: var(--expense-soft);
      color: var(--expense); display: inline-flex; align-items: center; justify-content: center; }
    .icon mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .message { color: var(--text-muted); }
    .danger { --mat-button-filled-container-color: #E11D48; --mat-button-filled-label-text-color: #fff; }
  `]
})
export class ConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData) {}
}
