// =====================================================================
// Data models (the shape of every record saved in Firebase)
// =====================================================================

export type Category =
  'Housing' | 'Food' | 'Transport' | 'Utilities' | 'Shopping' | 'Health' | 'Entertainment';

export interface CategoryInfo {
  name: Category;
  color: string; // same colours as the Figma design system
  icon: string;  // Material icon name
}

export const CATEGORIES: CategoryInfo[] = [
  { name: 'Housing', color: '#6366F1', icon: 'home' },
  { name: 'Food', color: '#F97316', icon: 'restaurant' },
  { name: 'Transport', color: '#0EA5E9', icon: 'directions_car' },
  { name: 'Utilities', color: '#14B8A6', icon: 'bolt' },
  { name: 'Shopping', color: '#EC4899', icon: 'shopping_bag' },
  { name: 'Health', color: '#8B5CF6', icon: 'fitness_center' },
  { name: 'Entertainment', color: '#EAB308', icon: 'movie' }
];

export function categoryInfo(name: string): CategoryInfo {
  return CATEGORIES.find(c => c.name === name) ?? CATEGORIES[0];
}

export const INCOME_TYPES = ['Salary', 'Freelance', 'Investments', 'Gift', 'Other'];

/** users/{uid}/incomes/{id} */
export interface Income {
  id?: string;
  source: string;
  type: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

/** users/{uid}/expenses/{id} */
export interface Expense {
  id?: string;
  category: Category;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  recurring: boolean;
  repeated?: boolean; // only in the UI: a recurring expense shown again in a later month
}

/** users/{uid}/goals/{id} */
export interface Goal {
  id?: string;
  title: string;
  type: 'Saving' | 'Debt';
  target: number;
  saved: number;
  deadline: string; // YYYY-MM-DD
}

/** users/{uid}/budgets/{YYYY-MM} → monthly limit per category */
export type BudgetLimits = Partial<Record<Category, number>>;

/** The signed-in user (kept in memory + localStorage) */
export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  token: string;
  expiresAt: number; // timestamp (ms)
}
