import { Directive, HostBinding, Input, OnChanges } from '@angular/core';

/**
 * Custom attribute directive: colours an element by how much of the budget is used.
 *   <mat-progress-bar [appBudgetStatus]="87"> → class "status-warn" (amber)
 * Rule from the design: green below 80%, amber from 80% to 100%, red above 100%.
 */
@Directive({ selector: '[appBudgetStatus]', standalone: false })
export class BudgetStatusDirective implements OnChanges {
  @Input('appBudgetStatus') percent = 0;

  @HostBinding('class.status-good') good = false;
  @HostBinding('class.status-warn') warn = false;
  @HostBinding('class.status-over') over = false;

  ngOnChanges(): void {
    this.over = this.percent > 100;
    this.warn = this.percent >= 80 && this.percent <= 100;
    this.good = this.percent < 80;
  }
}
