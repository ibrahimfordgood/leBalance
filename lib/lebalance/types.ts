// LeBalance - Core Type Definitions
// All types follow strict TypeScript patterns for type safety

export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'airtime'
  | 'utilities'
  | 'rent'
  | 'health'
  | 'education'
  | 'entertainment'
  | 'clothing'
  | 'family'
  | 'business'
  | 'other_expense';

export type IncomeCategory =
  | 'salary'
  | 'business_income'
  | 'gift'
  | 'loan_received'
  | 'other_income';

export type Category = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // Always positive, type determines sign
  category: Category;
  note?: string;
  timestamp: number; // Unix timestamp in ms
  createdAt: number; // When the transaction was created
}

export interface CategoryConfig {
  id: Category;
  label: string;
  icon: string; // Lucide icon name
  type: TransactionType;
  color: string; // Tailwind color class or hex
}

export interface DailyBalance {
  date: string; // YYYY-MM-DD
  balance: number;
  income: number;
  expenses: number;
}

export interface CategorySummary {
  category: Category;
  label: string;
  total: number;
  count: number;
  percentage: number;
  color: string;
}

export interface MonthSummary {
  month: string; // YYYY-MM
  totalIncome: number;
  totalExpenses: number;
  netChange: number;
  transactionCount: number;
  topExpenseCategory: Category | null;
  averageDailyExpense: number;
}

export interface UserSettings {
  initialBalance: number;
  onboardingCompleted: boolean;
  createdAt: number;
}

export interface TransactionFilters {
  type?: TransactionType;
  category?: Category;
  dateFrom?: number;
  dateTo?: number;
  searchQuery?: string;
}

// Chart data types
export interface BalanceChartPoint {
  date: string;
  balance: number;
  label: string; // Formatted date for display
}

export interface CategoryPieSlice {
  category: string;
  value: number;
  fill: string;
  label: string;
}
