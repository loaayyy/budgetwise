import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared-module';
import { BudgetListComponent } from './budget-list/budget-list.component';
import { BudgetDialogComponent } from './budget-dialog/budget-dialog.component';

const routes: Routes = [{ path: '', component: BudgetListComponent }];

@NgModule({
  declarations: [BudgetListComponent, BudgetDialogComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class BudgetsModule {}
