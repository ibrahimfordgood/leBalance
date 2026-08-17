// LeBalance - Transaction Store with Zustand Persist
// Handles all transaction state, persistence, and computed values

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Transaction,
  TransactionType,
  Category,
  TransactionFilters,
  DailyBalance,
  CategorySummary,
  MonthSummary,
  UserSettings,
  BalanceChartPoint,
  CategoryPieSlice,
} from '@/lib/lebalance/types';
import {
  CATEGORY_MAP,
  APP_CONFIG,
  getDateString,
  getMonthString,
} from '@/lib/lebalance/constants';

// Generate unique ID
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// Generate a persistent ID for this device/install, used to scope cloud backups.
// Stored in the persisted zustand state so it survives across sessions.
function generateDeviceId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : generateId();
}

export type SyncStatus = 'idle' | 'offline' | 'syncing' | 'synced' | 'error';

interface TransactionState {
  // Data
  transactions: Transaction[];
  settings: UserSettings;

  // Sync
  deviceId: string;
  pendingDeletes: string[];
  lastSyncedAt: number | null;
  syncStatus: SyncStatus;
  syncError: string | null;

  // Actions
  addTransaction: (
    type: TransactionType,
    amount: number,
    category: Category,
    note?: string,
    timestamp?: number
  ) => void;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt'>>) => void;
  deleteTransaction: (id: string) => void;
  clearAllTransactions: () => void;
  syncNow: () => Promise<void>;

  // Settings
  setInitialBalance: (balance: number) => void;
  completeOnboarding: () => void;
  resetApp: () => void;

  // Computed (these are functions, not stored values)
  getRunningBalance: () => number;
  getFilteredTransactions: (filters: TransactionFilters) => Transaction[];
  getDailyBalances: (days: number) => DailyBalance[];
  getCategorySummary: (type: TransactionType, days?: number) => CategorySummary[];
  getMonthSummary: (monthString?: string) => MonthSummary;
  getBalanceChartData: (days: number) => BalanceChartPoint[];
  getCategoryPieData: (days?: number) => CategoryPieSlice[];
  getTotalIncome: (days?: number) => number;
  getTotalExpenses: (days?: number) => number;
}

const DEFAULT_SETTINGS: UserSettings = {
  initialBalance: 0,
  onboardingCompleted: false,
  createdAt: Date.now(),
};

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      // Initial state
      transactions: [],
      settings: DEFAULT_SETTINGS,
      deviceId: '',
      pendingDeletes: [],
      lastSyncedAt: null,
      syncStatus: 'idle',
      syncError: null,

      // Add new transaction
      addTransaction: (type, amount, category, note, timestamp) => {
        const now = Date.now();
        const newTransaction: Transaction = {
          id: generateId(),
          type,
          amount: Math.abs(amount), // Ensure positive
          category,
          note: note?.trim() || undefined,
          timestamp: timestamp || now,
          createdAt: now,
        };

        set((state) => ({
          transactions: [newTransaction, ...state.transactions].sort(
            (a, b) => b.timestamp - a.timestamp
          ),
        }));
        void get().syncNow();
      },

      // Update existing transaction
      updateTransaction: (id, updates) => {
        set((state) => ({
          transactions: state.transactions
            .map((t) => (t.id === id ? { ...t, ...updates } : t))
            .sort((a, b) => b.timestamp - a.timestamp),
        }));
        void get().syncNow();
      },

      // Delete transaction
      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
          pendingDeletes: [...state.pendingDeletes, id],
        }));
        void get().syncNow();
      },

      // Clear all transactions (keep settings)
      clearAllTransactions: () => {
        set((state) => ({
          transactions: [],
          pendingDeletes: [...state.pendingDeletes, ...state.transactions.map((t) => t.id)],
        }));
        void get().syncNow();
      },

      // Push local state to the cloud and pull back anything missing locally.
      // No-ops quietly when offline or on failure — the next mutation or
      // reconnect will retry since nothing is marked synced until it succeeds.
      syncNow: async () => {
        if (typeof window === 'undefined' || !navigator.onLine) {
          set({ syncStatus: 'offline' });
          return;
        }

        const state = get();
        const deviceId = state.deviceId || generateDeviceId();
        if (state.deviceId !== deviceId) set({ deviceId });

        set({ syncStatus: 'syncing', syncError: null });

        try {
          const res = await fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deviceId,
              transactions: state.transactions,
              deletedIds: state.pendingDeletes,
              settings: state.settings,
            }),
          });

          if (!res.ok) throw new Error(`Sync failed: ${res.status}`);

          const data: {
            transactions: Transaction[];
            settings: (UserSettings & { deviceId: string }) | null;
          } = await res.json();

          const current = get();
          const localIds = new Set(current.transactions.map((t) => t.id));
          const merged = [
            ...current.transactions,
            ...data.transactions.filter((t) => !localIds.has(t.id)),
          ].sort((a, b) => b.timestamp - a.timestamp);

          // Restore case: local store is empty/fresh but the cloud has history
          // (e.g. reinstalled app) — adopt the remote settings too.
          const isFreshLocal =
            current.transactions.length === 0 && !current.settings.onboardingCompleted;
          const settings =
            isFreshLocal && data.settings
              ? {
                  initialBalance: data.settings.initialBalance,
                  onboardingCompleted: data.settings.onboardingCompleted,
                  createdAt: data.settings.createdAt,
                }
              : current.settings;

          set({
            transactions: merged,
            settings,
            pendingDeletes: [],
            lastSyncedAt: Date.now(),
            syncStatus: 'synced',
          });
        } catch (error) {
          set({
            syncStatus: 'error',
            syncError: error instanceof Error ? error.message : 'Sync failed',
          });
        }
      },

      // Set initial balance
      setInitialBalance: (balance) => {
        set((state) => ({
          settings: { ...state.settings, initialBalance: balance },
        }));
        void get().syncNow();
      },

      // Complete onboarding
      completeOnboarding: () => {
        set((state) => ({
          settings: { ...state.settings, onboardingCompleted: true },
        }));
        void get().syncNow();
      },

      // Reset entire app
      resetApp: () => {
        set((state) => ({
          transactions: [],
          settings: { ...DEFAULT_SETTINGS, createdAt: Date.now() },
          pendingDeletes: [...state.pendingDeletes, ...state.transactions.map((t) => t.id)],
        }));
        void get().syncNow();
      },

      // Get current running balance
      getRunningBalance: () => {
        const { transactions, settings } = get();
        const transactionTotal = transactions.reduce((sum, t) => {
          return t.type === 'income' ? sum + t.amount : sum - t.amount;
        }, 0);
        return settings.initialBalance + transactionTotal;
      },
      
      // Filter transactions
      getFilteredTransactions: (filters) => {
        const { transactions } = get();
        return transactions.filter((t) => {
          if (filters.type && t.type !== filters.type) return false;
          if (filters.category && t.category !== filters.category) return false;
          if (filters.dateFrom && t.timestamp < filters.dateFrom) return false;
          if (filters.dateTo && t.timestamp > filters.dateTo) return false;
          if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            const categoryLabel = CATEGORY_MAP[t.category]?.label.toLowerCase() || '';
            const note = t.note?.toLowerCase() || '';
            if (!categoryLabel.includes(query) && !note.includes(query)) {
              return false;
            }
          }
          return true;
        });
      },
      
      // Get daily balances for chart
      getDailyBalances: (days) => {
        const { transactions, settings } = get();
        const result: DailyBalance[] = [];
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        // Start from `days` ago
        const startDate = new Date(today);
        startDate.setDate(startDate.getDate() - days + 1);
        startDate.setHours(0, 0, 0, 0);
        
        // Calculate running balance before start date
        let runningBalance = settings.initialBalance;
        for (const t of [...transactions].reverse()) {
          if (t.timestamp < startDate.getTime()) {
            runningBalance += t.type === 'income' ? t.amount : -t.amount;
          }
        }
        
        // Build daily data
        for (let i = 0; i < days; i++) {
          const date = new Date(startDate);
          date.setDate(startDate.getDate() + i);
          const dateStr = getDateString(date);
          
          const dayStart = new Date(date);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(date);
          dayEnd.setHours(23, 59, 59, 999);
          
          const dayTransactions = transactions.filter(
            (t) => t.timestamp >= dayStart.getTime() && t.timestamp <= dayEnd.getTime()
          );
          
          const income = dayTransactions
            .filter((t) => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
          const expenses = dayTransactions
            .filter((t) => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
          
          runningBalance += income - expenses;
          
          result.push({
            date: dateStr,
            balance: runningBalance,
            income,
            expenses,
          });
        }
        
        return result;
      },
      
      // Get category summary
      getCategorySummary: (type, days) => {
        const { transactions } = get();
        const cutoff = days
          ? Date.now() - days * 24 * 60 * 60 * 1000
          : 0;
        
        const filtered = transactions.filter(
          (t) => t.type === type && t.timestamp >= cutoff
        );
        
        const total = filtered.reduce((sum, t) => sum + t.amount, 0);
        
        // Group by category
        const categoryTotals = new Map<Category, { total: number; count: number }>();
        for (const t of filtered) {
          const current = categoryTotals.get(t.category) || { total: 0, count: 0 };
          categoryTotals.set(t.category, {
            total: current.total + t.amount,
            count: current.count + 1,
          });
        }
        
        // Convert to array and sort by total
        const result: CategorySummary[] = [];
        for (const [category, data] of categoryTotals) {
          const config = CATEGORY_MAP[category];
          if (config) {
            result.push({
              category,
              label: config.label,
              total: data.total,
              count: data.count,
              percentage: total > 0 ? (data.total / total) * 100 : 0,
              color: config.color,
            });
          }
        }
        
        return result.sort((a, b) => b.total - a.total);
      },
      
      // Get month summary
      getMonthSummary: (monthString) => {
        const { transactions } = get();
        const targetMonth = monthString || getMonthString(new Date());
        
        const monthTransactions = transactions.filter((t) => {
          const tMonth = getMonthString(new Date(t.timestamp));
          return tMonth === targetMonth;
        });
        
        const totalIncome = monthTransactions
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0);
        
        const totalExpenses = monthTransactions
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);
        
        // Find top expense category
        const expenseSummary = get().getCategorySummary('expense');
        const topExpenseCategory = expenseSummary[0]?.category || null;
        
        // Calculate days in month for average
        const [year, month] = targetMonth.split('-').map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();
        
        return {
          month: targetMonth,
          totalIncome,
          totalExpenses,
          netChange: totalIncome - totalExpenses,
          transactionCount: monthTransactions.length,
          topExpenseCategory,
          averageDailyExpense: totalExpenses / daysInMonth,
        };
      },
      
      // Get balance chart data for recharts
      getBalanceChartData: (days) => {
        const dailyBalances = get().getDailyBalances(days);
        return dailyBalances.map((d) => ({
          date: d.date,
          balance: d.balance,
          label: new Date(d.date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
          }),
        }));
      },
      
      // Get category pie data for recharts
      getCategoryPieData: (days) => {
        const summary = get().getCategorySummary('expense', days);
        return summary.slice(0, 6).map((s) => ({
          category: s.category,
          value: s.total,
          fill: s.color,
          label: s.label,
        }));
      },
      
      // Get total income
      getTotalIncome: (days) => {
        const { transactions } = get();
        const cutoff = days ? Date.now() - days * 24 * 60 * 60 * 1000 : 0;
        return transactions
          .filter((t) => t.type === 'income' && t.timestamp >= cutoff)
          .reduce((sum, t) => sum + t.amount, 0);
      },
      
      // Get total expenses
      getTotalExpenses: (days) => {
        const { transactions } = get();
        const cutoff = days ? Date.now() - days * 24 * 60 * 60 * 1000 : 0;
        return transactions
          .filter((t) => t.type === 'expense' && t.timestamp >= cutoff)
          .reduce((sum, t) => sum + t.amount, 0);
      },
    }),
    {
      name: APP_CONFIG.storageKey,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        transactions: state.transactions,
        settings: state.settings,
        deviceId: state.deviceId,
        pendingDeletes: state.pendingDeletes,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
