// LeBalance - Application Constants
// Centralized configuration for categories, colors, and app settings

import type { CategoryConfig, ExpenseCategory, IncomeCategory } from './types';

// Expense Categories with icons and colors
export const EXPENSE_CATEGORIES: CategoryConfig[] = [
  { id: 'food', label: 'Food & Meals', icon: 'UtensilsCrossed', type: 'expense', color: '#ef4444' },
  { id: 'transport', label: 'Transport', icon: 'Car', type: 'expense', color: '#f97316' },
  { id: 'airtime', label: 'Airtime & Data', icon: 'Smartphone', type: 'expense', color: '#eab308' },
  { id: 'utilities', label: 'Utilities', icon: 'Zap', type: 'expense', color: '#84cc16' },
  { id: 'rent', label: 'Rent & Housing', icon: 'Home', type: 'expense', color: '#22c55e' },
  { id: 'health', label: 'Health & Medical', icon: 'Heart', type: 'expense', color: '#14b8a6' },
  { id: 'education', label: 'Education', icon: 'GraduationCap', type: 'expense', color: '#06b6d4' },
  { id: 'entertainment', label: 'Entertainment', icon: 'Music', type: 'expense', color: '#3b82f6' },
  { id: 'clothing', label: 'Clothing', icon: 'Shirt', type: 'expense', color: '#6366f1' },
  { id: 'family', label: 'Family Support', icon: 'Users', type: 'expense', color: '#8b5cf6' },
  { id: 'business', label: 'Business Expense', icon: 'Briefcase', type: 'expense', color: '#a855f7' },
  { id: 'other_expense', label: 'Other', icon: 'MoreHorizontal', type: 'expense', color: '#64748b' },
];

// Income Categories with icons and colors
export const INCOME_CATEGORIES: CategoryConfig[] = [
  { id: 'salary', label: 'Salary & Wages', icon: 'Wallet', type: 'income', color: '#22c55e' },
  { id: 'business_income', label: 'Business Income', icon: 'Store', type: 'income', color: '#10b981' },
  { id: 'gift', label: 'Gift Received', icon: 'Gift', type: 'income', color: '#14b8a6' },
  { id: 'loan_received', label: 'Loan Received', icon: 'HandCoins', type: 'income', color: '#06b6d4' },
  { id: 'other_income', label: 'Other Income', icon: 'Plus', type: 'income', color: '#0ea5e9' },
];

// Combined categories map for quick lookup
export const CATEGORY_MAP: Record<string, CategoryConfig> = {
  ...Object.fromEntries(EXPENSE_CATEGORIES.map(c => [c.id, c])),
  ...Object.fromEntries(INCOME_CATEGORIES.map(c => [c.id, c])),
};

// Currency formatting
export const CURRENCY = {
  symbol: 'LE',
  code: 'SLL',
  locale: 'en-SL',
} as const;

// Format currency with LE prefix
export function formatCurrency(amount: number, showSign = false): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));
  
  if (showSign && amount !== 0) {
    const sign = amount >= 0 ? '+' : '-';
    return `${sign}${CURRENCY.symbol} ${formatted}`;
  }
  
  if (amount < 0) {
    return `-${CURRENCY.symbol} ${formatted}`;
  }
  
  return `${CURRENCY.symbol} ${formatted}`;
}

// Format compact currency for charts
export function formatCurrencyCompact(amount: number): string {
  if (Math.abs(amount) >= 1000000) {
    return `${CURRENCY.symbol} ${(amount / 1000000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `${CURRENCY.symbol} ${(amount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
}

// Date formatting helpers
export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function formatDateShort(timestamp: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(timestamp));
}

export function formatTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestamp));
}

export function formatDateTime(timestamp: number): string {
  return `${formatDate(timestamp)} ${formatTime(timestamp)}`;
}

// Get date string in YYYY-MM-DD format
export function getDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

// Get month string in YYYY-MM format
export function getMonthString(date: Date): string {
  return date.toISOString().slice(0, 7);
}

// Chart colors for pie chart - vibrant colors that work in both light and dark mode
export const CHART_COLORS = [
  '#10b981', // emerald
  '#f59e0b', // amber
  '#3b82f6', // blue
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#14b8a6', // teal
  '#f97316', // orange
  '#6366f1', // indigo
  '#22c55e', // green
];

// App metadata
export const APP_CONFIG = {
  name: 'LeBalance',
  tagline: 'Track Your Cash, Build Your Future',
  version: '1.0.0',
  storageKey: 'lebalance-store',
} as const;
