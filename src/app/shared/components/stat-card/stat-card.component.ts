import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Summary card used on the Dashboard and list pages (Income, Expenses, Balance, Saved…). */
@Component({
  selector: 'app-stat-card',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <mat-card appearance="outlined" class="panel stat-card">
      <div class="top">
        <span class="label">{{ label }}</span>
        <span class="icon" [ngClass]="'tone-' + tone"><mat-icon>{{ icon }}</mat-icon></span>
      </div>
      <div class="value">{{ value }}</div>
      <div class="hint" *ngIf="hint">{{ hint }}</div>
    </mat-card>
  `,
  styles: [`
    .stat-card { padding: 20px !important; height: 100%; }
    .top { display: flex; align-items: center; gap: 12px; }
    .label { flex: 1; font-size: 13px; font-weight: 500; color: var(--text-muted); }
    .icon { width: 36px; height: 36px; border-radius: 10px; display: inline-flex;
      align-items: center; justify-content: center; }
    .icon mat-icon { font-size: 20px; width: 20px; height: 20px; }
    .value { font-size: 26px; line-height: 34px; font-weight: 700; letter-spacing: -.6px; margin-top: 12px; }
    .hint { font-size: 13px; color: var(--text-muted); margin-top: 6px; }
    .tone-income { background: var(--income-soft); color: var(--income); }
    .tone-expense { background: var(--expense-soft); color: var(--expense); }
    .tone-primary { background: var(--primary-soft); color: var(--primary); }
    .tone-goal { background: var(--goal-soft); color: var(--goal); }
    .tone-warning { background: var(--warning-soft); color: var(--warning); }
    .tone-violet { background: var(--violet-soft); color: var(--violet); }
  `]
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value = '';
  @Input() icon = 'info';
  @Input() tone: 'income' | 'expense' | 'primary' | 'goal' | 'warning' | 'violet' = 'primary';
  @Input() hint = '';
}
