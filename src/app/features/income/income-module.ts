import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared-module';
import { IncomeListComponent } from './income-list/income-list.component';
import { IncomeDialogComponent } from './income-dialog/income-dialog.component';

const routes: Routes = [{ path: '', component: IncomeListComponent }];

@NgModule({
  declarations: [IncomeListComponent, IncomeDialogComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class IncomeModule {}
