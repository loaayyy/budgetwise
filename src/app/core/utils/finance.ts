// =====================================================================
// Small helper functions for months and totals (used by many pages)
// A "month" is always a string like "2026-12".
// =====================================================================
import { BudgetLimits, CATEGORIES, Category, Expense, Goal, Income } from '../models';

export function toMonth(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function currentMonth(): string {
  return toMonth(new Date());
}

export function today(): string {
  const d = new Date();
  return `${toMonth(d)}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  return toMonth(new Date(y, m - 1 + n, 1));
}

export function monthOf(date: string): string {
  return date.slice(0, 7);
}

/** The last `count` months, oldest first, ending with `month`. */
export function lastMonths(month: string, count: number): string[] {
  const list: string[] = [];
  for (let i = count - 1; i >= 0; i--) list.push(addMonths(month, -i));
  return list;
}

export function shortMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'short' });
}

export function sum<T>(items: T[], value: (item: T) => number): number {
  return items.reduce((total, item) => total + (Number(value(item)) || 0), 0);
}

export function incomesForMonth(all: Income[], month: string): Income[] {
  return all.filter(i => monthOf(i.date) === month)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Expenses of a month. A recurring expense also appears in every month after
 * the month it was created in (same day of the month).
 */
export function expensesForMonth(all: Expense[], month: string): Expense[] {
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  return all
    .filter(e => monthOf(e.date) === month || (e.recurring && monthOf(e.date) < month))
    .map(e => {
      if (monthOf(e.date) === month) return e;
      const day = Math.min(Number(e.date.slice(8, 10)), daysInMonth);
      return { ...e, date: `${month}-${String(day).padStart(2, '0')}`, repeated: true };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function spentByCategory(expenses: Expense[]): Record<Category, number> {
  const result = {} as Record<Category, number>;
  CATEGORIES.forEach(c => result[c.name] = 0);
  expenses.forEach(e => result[e.category] = (result[e.category] ?? 0) + Number(e.amount));
  return result;
}

export function totalLimit(limits: BudgetLimits): number {
  return Object.values(limits).reduce((t: number, v) => t + (Number(v) || 0), 0);
}

export function goalPercent(goal: Goal): number {
  return goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
}

/** Budget status rule from the design: green < 80%, amber 80–100%, red > 100% */
export function budgetStatus(percent: number): { label: string; badge: string } {
  if (percent > 100) return { label: 'Over budget', badge: 'badge-danger' };
  if (percent >= 100) return { label: 'Limit reached', badge: 'badge-warning' };
  if (percent >= 80) return { label: 'Near limit', badge: 'badge-warning' };
  return { label: 'On track', badge: 'badge-success' };
}
