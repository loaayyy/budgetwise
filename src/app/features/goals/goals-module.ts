import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared-module';
import { GoalListComponent } from './goal-list/goal-list.component';
import { GoalDialogComponent } from './goal-dialog/goal-dialog.component';
import { AddAmountDialogComponent } from './add-amount-dialog/add-amount-dialog.component';

const routes: Routes = [{ path: '', component: GoalListComponent }];

@NgModule({
  declarations: [GoalListComponent, GoalDialogComponent, AddAmountDialogComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class GoalsModule {}
