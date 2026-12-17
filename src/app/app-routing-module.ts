import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';

const routes: Routes = [
  // Authentication pages (no sidebar)
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },

  // App pages: inside the shell (sidebar + top bar), only after login.
  // Each page is a feature module loaded only when it is opened (lazy loading).
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        data: { title: 'Dashboard', subtitle: 'Your financial overview' },
        loadChildren: () => import('./features/dashboard/dashboard-module').then(m => m.DashboardModule)
      },
      {
        path: 'income',
        data: { title: 'Income', subtitle: 'Track every source of money coming in' },
        loadChildren: () => import('./features/income/income-module').then(m => m.IncomeModule)
      },
      {
        path: 'expenses',
        data: { title: 'Expenses', subtitle: 'See where your money goes, by category' },
        loadChildren: () => import('./features/expenses/expenses-module').then(m => m.ExpensesModule)
      },
      {
        path: 'budgets',
        data: { title: 'Budgets', subtitle: 'Set monthly limits for each category' },
        loadChildren: () => import('./features/budgets/budgets-module').then(m => m.BudgetsModule)
      },
      {
        path: 'goals',
        data: { title: 'Goals', subtitle: 'Save for what matters and pay off debts' },
        loadChildren: () => import('./features/goals/goals-module').then(m => m.GoalsModule)
      },
      {
        path: 'reports',
        data: { title: 'Reports', subtitle: 'Income vs expenses, budget variance and savings' },
        loadChildren: () => import('./features/reports/reports-module').then(m => m.ReportsModule)
      }
    ]
  },

  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
