import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { Goal } from '../../../core/models';
import { GoalService } from '../../../core/services/goal.service';
import { NotifyService } from '../../../core/services/notify.service';
import { goalPercent, sum } from '../../../core/utils/finance';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { GoalDialogComponent } from '../goal-dialog/goal-dialog.component';
import { AddAmountDialogComponent } from '../add-amount-dialog/add-amount-dialog.component';

/** Goals page: a card per saving / debt goal with progress, deadline and "Add amount". */
@Component({
  selector: 'app-goal-list',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './goal-list.component.html',
  styleUrl: './goal-list.component.scss'
})
export class GoalListComponent implements OnInit, OnDestroy {
  goals: Goal[] = [];
  loading = true;
  totalSaved = 0;
  totalTarget = 0;
  completed = 0;
  percent = goalPercent;

  private sub = new Subscription();

  constructor(private goalService: GoalService, private dialog: MatDialog, private notify: NotifyService) {}

  ngOnInit(): void {
    this.sub.add(this.goalService.items$.subscribe(goals => {
      // unfinished goals first, then by deadline
      this.goals = [...goals].sort((a, b) =>
        Number(this.isDone(a)) - Number(this.isDone(b)) || a.deadline.localeCompare(b.deadline));
      this.totalSaved = sum(goals, g => g.saved);
      this.totalTarget = sum(goals, g => g.target);
      this.completed = goals.filter(g => this.isDone(g)).length;
    }));
    this.goalService.getAll().subscribe({
      next: () => this.loading = false,
      error: () => { this.loading = false; this.notify.error('Could not load your goals.'); }
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  isDone(goal: Goal): boolean {
    return goal.saved >= goal.target;
  }

  daysLeft(goal: Goal): number {
    return Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / 86400000);
  }

  barClass(goal: Goal): string {
    return this.isDone(goal) ? 'bar-done' : goal.type === 'Debt' ? 'bar-debt' : 'bar-goal';
  }

  openNew(): void {
    this.dialog.open(GoalDialogComponent, { width: '520px', data: {} });
  }

  openEdit(goal: Goal): void {
    this.dialog.open(GoalDialogComponent, { width: '520px', data: { goal } });
  }

  openAddAmount(goal: Goal): void {
    this.dialog.open(AddAmountDialogComponent, { width: '420px', data: { goal } });
  }

  confirmDelete(goal: Goal): void {
    this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: { title: 'Delete goal', message: `Delete “${goal.title}”? This can’t be undone.` }
    }).afterClosed().subscribe(ok => {
      if (!ok || !goal.id) return;
      this.goalService.delete(goal.id).subscribe({
        next: () => this.notify.success('Goal deleted'),
        error: () => this.notify.error('Could not delete. Please try again.')
      });
    });
  }
}
