import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { addMonths } from '../../../core/utils/finance';

/**
 * Month selector with previous / next arrows.
 * Two-way binding:  <app-month-picker [(month)]="month"></app-month-picker>
 */
@Component({
  selector: 'app-month-picker',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="month-picker">
      <button mat-icon-button type="button" (click)="change(-1)" matTooltip="Previous month">
        <mat-icon>chevron_left</mat-icon>
      </button>
      <span class="label"><mat-icon>calendar_month</mat-icon>{{ month | monthLabel }}</span>
      <button mat-icon-button type="button" (click)="change(1)" matTooltip="Next month">
        <mat-icon>chevron_right</mat-icon>
      </button>
    </div>
  `,
  styles: [`
    .month-picker {
      display: inline-flex; align-items: center; gap: 2px; height: 44px;
      background: #fff; border: 1px solid var(--border-strong); border-radius: 8px; padding: 0 2px;
    }
    .label { display: inline-flex; align-items: center; gap: 8px; min-width: 150px;
      justify-content: center; font-weight: 500; }
    .label mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); }
  `]
})
export class MonthPickerComponent {
  @Input() month = '';
  @Output() monthChange = new EventEmitter<string>();

  change(step: number): void {
    this.month = addMonths(this.month, step);
    this.monthChange.emit(this.month);
  }
}
