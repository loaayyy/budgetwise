import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** Shown when a list has no data yet, with a button for the first item. */
@Component({
  selector: 'app-empty-state',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <div class="empty">
      <div class="circle"><mat-icon>{{ icon }}</mat-icon></div>
      <h3>{{ title }}</h3>
      <p>{{ message }}</p>
      <button mat-flat-button *ngIf="actionText" (click)="action.emit()">
        <mat-icon>add</mat-icon>{{ actionText }}
      </button>
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty { display: flex; flex-direction: column; align-items: center; text-align: center;
      gap: 12px; padding: 48px 24px; }
    .circle { width: 64px; height: 64px; border-radius: 50%; background: var(--primary-soft);
      color: var(--primary); display: flex; align-items: center; justify-content: center; }
    .circle mat-icon { font-size: 32px; width: 32px; height: 32px; }
    h3 { font-size: 16px; font-weight: 600; }
    p { color: var(--text-muted); font-size: 13px; max-width: 360px; }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Nothing here yet';
  @Input() message = '';
  @Input() actionText = '';
  @Output() action = new EventEmitter<void>();
}
