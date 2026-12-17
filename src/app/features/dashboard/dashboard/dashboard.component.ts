import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription, combineLatest, forkJoin } from 'rxjs';
import { BudgetLimits, CATEGORIES, CategoryInfo, Expense, Goal, Income } from '../../../core/models';
import { BudgetService } from '../../../core/services/budget.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { GoalService } from '../../../core/services/goal.service';
import { IncomeService } from '../../../core/services/income.service';
import { NotifyService } from '../../../core/services/notify.service';
import { SampleDataService } from '../../../core/services/sample-data.service';
import {
  addMonths, currentMonth, expensesForMonth, goalPercent, incomesForMonth, lastMonths, shortMonth,
  spentByCategory, sum
} from '../../../core/utils/finance';

interface CategoryRow { info: CategoryInfo; amount: number; percent: number; }
interface BudgetRow { info: CategoryInfo; limit: number; spent: number; percent: number; }

/** Dashboard: 4 summary cards, income vs expenses chart, spending by category, budgets and goals. */
@Component({
  selector: 'app-dashboard',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  month = currentMonth();
  loading = true;
  loadingSample = false;
  hasAnyData = false;

  // summary cards
  income = 0;
  expenses = 0;
  balance = 0;
  savedTotal = 0;
  targetTotal = 0;
  incomeChange = 0;
  expenseChange = 0;

  // charts and lists
  barData: any = { labels: [], datasets: [] };
  barOptions: any = {};
  doughnutData: any = { labels: [], datasets: [] };
  doughnutOptions: any = {};
  categoryRows: CategoryRow[] = [];
  budgetRows: BudgetRow[] = [];
  goals: Goal[] = [];
  completedGoals = 0;
  goalPercent = goalPercent;

  private incomes: Income[] = [];
  private allExpenses: Expense[] = [];
  private allGoals: Goal[] = [];
  private limits: BudgetLimits = {};
  private sub = new Subscription();

  constructor(
    private incomeService: IncomeService,
    private expenseService: ExpenseService,
    private goalService: GoalService,
    private budgetService: BudgetService,
    private sampleData: SampleDataService,
    private notify: NotifyService
  ) {}

  ngOnInit(): void {
    this.sub.add(combineLatest([this.incomeService.items$, this.expenseService.items$, this.goalService.items$])
      .subscribe(([incomes, expenses, goals]) => {
        this.incomes = incomes;
        this.allExpenses = expenses;
        this.allGoals = goals;
        this.refresh();
      }));

    forkJoin([this.incomeService.getAll(), this.expenseService.getAll(), this.goalService.getAll()]).subscribe({
      next: () => this.loading = false,
      error: () => {
        this.loading = false;
        this.notify.error('Could not load your data. Check the Firebase settings and your connection.');
      }
    });
    this.loadBudget();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  get allGoalsCount(): number {
    return this.allGoals.length;
  }

  onMonthChange(month: string): void {
    this.month = month;
    this.refresh();
    this.loadBudget();
  }

  loadSampleData(): void {
    this.loadingSample = true;
    this.sampleData.load().subscribe({
      next: () => {
        this.loadingSample = false;
        this.month = currentMonth();
        this.loadBudget();
        this.notify.success('Sample data loaded');
      },
      error: () => {
        this.loadingSample = false;
        this.notify.error('Could not load the sample data.');
      }
    });
  }

  private loadBudget(): void {
    this.budgetService.getMonth(this.month).subscribe(limits => {
      this.limits = limits;
      this.refresh();
    });
  }

  private refresh(): void {
    this.hasAnyData = this.incomes.length + this.allExpenses.length + this.allGoals.length > 0;
    const prev = addMonths(this.month, -1);
    const monthExpenses = expensesForMonth(this.allExpenses, this.month);

    this.income = sum(incomesForMonth(this.incomes, this.month), i => i.amount);
    this.expenses = sum(monthExpenses, e => e.amount);
    this.balance = this.income - this.expenses;
    const prevIncome = sum(incomesForMonth(this.incomes, prev), i => i.amount);
    const prevExpenses = sum(expensesForMonth(this.allExpenses, prev), e => e.amount);
    this.incomeChange = prevIncome ? ((this.income - prevIncome) / prevIncome) * 100 : 0;
    this.expenseChange = prevExpenses ? ((this.expenses - prevExpenses) / prevExpenses) * 100 : 0;
    this.savedTotal = sum(this.allGoals.filter(g => g.type === 'Saving'), g => g.saved);
    this.targetTotal = sum(this.allGoals.filter(g => g.type === 'Saving'), g => g.target);

    this.buildBarChart();
    this.buildCategories(monthExpenses);
    this.buildBudgets(monthExpenses);
    this.goals = [...this.allGoals].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4);
    this.completedGoals = this.allGoals.filter(g => g.saved >= g.target).length;
  }

  private buildBarChart(): void {
    const months = lastMonths(this.month, 6);
    this.barData = {
      labels: months.map(shortMonth),
      datasets: [
        {
          label: 'Income', backgroundColor: '#10B981', borderRadius: 4, maxBarThickness: 22,
          data: months.map(m => sum(incomesForMonth(this.incomes, m), i => i.amount))
        },
        {
          label: 'Expenses', backgroundColor: '#E11D48', borderRadius: 4, maxBarThickness: 22,
          data: months.map(m => sum(expensesForMonth(this.allExpenses, m), e => e.amount))
        }
      ]
    };
    this.barOptions = {
      plugins: { legend: { position: 'top', align: 'end' } },
      scales: {
        x: { grid: { display: false } },
        y: {
          beginAtZero: true, grid: { color: '#E2E8F0' }, border: { display: false },
          ticks: { callback: (v: number) => v >= 1000 ? v / 1000 + 'k' : v }
        }
      }
    };
  }

  private buildCategories(monthExpenses: Expense[]): void {
    const spent = spentByCategory(monthExpenses);
    this.categoryRows = CATEGORIES
      .map(info => ({ info, amount: spent[info.name], percent: this.expenses ? (spent[info.name] / this.expenses) * 100 : 0 }))
      .filter(r => r.amount > 0)
      .sort((a, b) => b.amount - a.amount);
    this.doughnutData = {
      labels: this.categoryRows.map(r => r.info.name),
      datasets: [{
        data: this.categoryRows.map(r => r.amount),
        backgroundColor: this.categoryRows.map(r => r.info.color),
        borderWidth: 2, borderColor: '#FFFFFF'
      }]
    };
    this.doughnutOptions = { cutout: '72%', plugins: { legend: { display: false } } };
  }

  private buildBudgets(monthExpenses: Expense[]): void {
    const spent = spentByCategory(monthExpenses);
    this.budgetRows = CATEGORIES
      .filter(c => (this.limits[c.name] ?? 0) > 0)
      .map(info => {
        const limit = this.limits[info.name] ?? 0;
        return { info, limit, spent: spent[info.name], percent: Math.round((spent[info.name] / limit) * 100) };
      });
  }
}
