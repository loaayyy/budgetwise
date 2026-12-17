import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription, combineLatest, forkJoin } from 'rxjs';
import { BudgetLimits, CATEGORIES, CategoryInfo, Expense, Goal, Income } from '../../../core/models';
import { BudgetService } from '../../../core/services/budget.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { GoalService } from '../../../core/services/goal.service';
import { IncomeService } from '../../../core/services/income.service';
import { NotifyService } from '../../../core/services/notify.service';
import {
  budgetStatus, currentMonth, expensesForMonth, goalPercent, incomesForMonth, lastMonths, shortMonth,
  spentByCategory, sum, totalLimit
} from '../../../core/utils/finance';

interface MonthRow { month: string; income: number; expenses: number; net: number; rate: number; }
interface VarianceRow {
  info: CategoryInfo; limit: number; spent: number; variance: number; percent: number;
  status: { label: string; badge: string };
}

/** Reports: 3 tabs — Income vs Expenses, Budget Variance, Savings Progress (chart + table each). */
@Component({
  selector: 'app-reports',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss'
})
export class ReportsComponent implements OnInit, OnDestroy {
  month = currentMonth();
  loading = true;
  goalPercent = goalPercent;

  // Tab 1
  monthRows: MonthRow[] = [];
  totalIncome = 0;
  totalExpenses = 0;
  ieData: any = { labels: [], datasets: [] };
  ieOptions: any = {};
  // Tab 2
  varianceRows: VarianceRow[] = [];
  totalBudget = 0;
  totalSpent = 0;
  varianceData: any = { labels: [], datasets: [] };
  varianceOptions: any = {};
  // Tab 3
  goals: Goal[] = [];
  savedTotal = 0;
  targetTotal = 0;
  savingsData: any = { labels: [], datasets: [] };
  savingsOptions: any = {};

  monthColumns = ['month', 'income', 'expenses', 'net', 'rate'];
  varianceColumns = ['category', 'limit', 'spent', 'variance', 'status'];
  goalColumns = ['title', 'type', 'saved', 'target', 'progress', 'deadline'];

  private incomes: Income[] = [];
  private expenses: Expense[] = [];
  private limits: BudgetLimits = {};
  private sub = new Subscription();

  constructor(
    private incomeService: IncomeService,
    private expenseService: ExpenseService,
    private goalService: GoalService,
    private budgetService: BudgetService,
    private notify: NotifyService
  ) {}

  ngOnInit(): void {
    this.sub.add(combineLatest([this.incomeService.items$, this.expenseService.items$, this.goalService.items$])
      .subscribe(([incomes, expenses, goals]) => {
        this.incomes = incomes;
        this.expenses = expenses;
        this.goals = goals;
        this.refresh();
      }));
    forkJoin([this.incomeService.getAll(), this.expenseService.getAll(), this.goalService.getAll()]).subscribe({
      next: () => this.loading = false,
      error: () => { this.loading = false; this.notify.error('Could not load the report data.'); }
    });
    this.loadBudget();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  onMonthChange(month: string): void {
    this.month = month;
    this.refresh();
    this.loadBudget();
  }

  private loadBudget(): void {
    this.budgetService.getMonth(this.month).subscribe(limits => {
      this.limits = limits;
      this.refresh();
    });
  }

  private refresh(): void {
    this.buildIncomeVsExpenses();
    this.buildVariance();
    this.buildSavings();
  }

  /** Tab 1: the 6 months ending with the selected month */
  private buildIncomeVsExpenses(): void {
    this.monthRows = lastMonths(this.month, 6).map(m => {
      const income = sum(incomesForMonth(this.incomes, m), i => i.amount);
      const expenses = sum(expensesForMonth(this.expenses, m), e => e.amount);
      return { month: m, income, expenses, net: income - expenses, rate: income ? ((income - expenses) / income) * 100 : 0 };
    });
    this.totalIncome = sum(this.monthRows, r => r.income);
    this.totalExpenses = sum(this.monthRows, r => r.expenses);
    this.ieData = {
      labels: this.monthRows.map(r => shortMonth(r.month)),
      datasets: [
        { type: 'bar', label: 'Income', data: this.monthRows.map(r => r.income), backgroundColor: '#10B981', borderRadius: 4, maxBarThickness: 26 },
        { type: 'bar', label: 'Expenses', data: this.monthRows.map(r => r.expenses), backgroundColor: '#E11D48', borderRadius: 4, maxBarThickness: 26 },
        { type: 'line', label: 'Net', data: this.monthRows.map(r => r.net), borderColor: '#4F46E5', backgroundColor: '#4F46E5', tension: .3, pointRadius: 4 }
      ]
    };
    this.ieOptions = this.moneyAxes();
  }

  /** Tab 2: limit vs spent per category for the selected month */
  private buildVariance(): void {
    const spent = spentByCategory(expensesForMonth(this.expenses, this.month));
    this.varianceRows = CATEGORIES
      .filter(c => (this.limits[c.name] ?? 0) > 0 || spent[c.name] > 0)
      .map(info => {
        const limit = this.limits[info.name] ?? 0;
        const percent = limit ? Math.round((spent[info.name] / limit) * 100) : 0;
        return {
          info, limit, spent: spent[info.name], variance: limit - spent[info.name], percent,
          status: limit ? budgetStatus(percent) : { label: 'No limit', badge: 'badge-neutral' }
        };
      });
    this.totalBudget = totalLimit(this.limits);
    this.totalSpent = sum(this.varianceRows, r => r.spent);
    this.varianceData = {
      labels: this.varianceRows.map(r => r.info.name),
      datasets: [
        { label: 'Limit', data: this.varianceRows.map(r => r.limit), backgroundColor: '#C7D2FE', borderRadius: 4, maxBarThickness: 24 },
        {
          label: 'Spent', data: this.varianceRows.map(r => r.spent), borderRadius: 4, maxBarThickness: 24,
          backgroundColor: this.varianceRows.map(r => r.percent > 100 ? '#E11D48' : r.percent >= 80 ? '#F59E0B' : '#10B981')
        }
      ]
    };
    this.varianceOptions = this.moneyAxes();
  }

  /** Tab 3: every goal, saved vs what is left */
  private buildSavings(): void {
    this.savedTotal = sum(this.goals, g => g.saved);
    this.targetTotal = sum(this.goals, g => g.target);
    this.savingsData = {
      labels: this.goals.map(g => g.title),
      datasets: [
        {
          label: 'Saved / paid', data: this.goals.map(g => g.saved), borderRadius: 4, maxBarThickness: 22,
          backgroundColor: this.goals.map(g => g.saved >= g.target ? '#10B981' : g.type === 'Debt' ? '#7C3AED' : '#0EA5E9')
        },
        { label: 'Left', data: this.goals.map(g => Math.max(0, g.target - g.saved)), backgroundColor: '#E2E8F0', borderRadius: 4, maxBarThickness: 22 }
      ]
    };
    this.savingsOptions = {
      indexAxis: 'y',
      scales: {
        x: { stacked: true, beginAtZero: true, grid: { color: '#E2E8F0' }, ticks: { callback: (v: number) => v >= 1000 ? v / 1000 + 'k' : v } },
        y: { stacked: true, grid: { display: false } }
      }
    };
  }

  private moneyAxes(): any {
    return {
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: '#E2E8F0' }, border: { display: false },
             ticks: { callback: (v: number) => Math.abs(v) >= 1000 ? v / 1000 + 'k' : v } }
      }
    };
  }

  print(): void {
    window.print();
  }
}
