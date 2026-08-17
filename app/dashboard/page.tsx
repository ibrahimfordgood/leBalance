'use client';

import * as React from 'react';
import { AppShell } from '@/components/lebalance/app-shell';
import { BalanceDisplay } from '@/components/lebalance/balance-display';
import { QuickEntryForm, QuickActionButtons } from '@/components/lebalance/quick-entry-form';
import { BalanceLineChart } from '@/components/lebalance/balance-line-chart';
import { ExpensePieChart } from '@/components/lebalance/expense-pie-chart';
import { RecentTransactions } from '@/components/lebalance/recent-transactions';

export default function DashboardPage() {
  return (
    <AppShell>
    <div className="flex flex-col gap-6 pb-24">
      {/* Balance Display */}
      <BalanceDisplay />

      {/* Quick Actions */}
      <QuickActionButtons />

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <BalanceLineChart days={30} />
        <ExpensePieChart days={30} />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions limit={5} />

      {/* Floating Add Button - circular, floats above the bottom nav */}
      <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-50">
        <QuickEntryForm />
      </div>
    </div>
    </AppShell>
  );
}
