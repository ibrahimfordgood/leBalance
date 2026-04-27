'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';
import { formatCurrency } from '@/lib/lebalance/constants';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BalanceDisplayProps {
  className?: string;
}

export function BalanceDisplay({ className }: BalanceDisplayProps) {
  // Subscribe to actual data to trigger re-renders when transactions change
  const transactions = useTransactionStore((s) => s.transactions);
  const settings = useTransactionStore((s) => s.settings);
  const getRunningBalance = useTransactionStore((s) => s.getRunningBalance);
  const getTotalIncome = useTransactionStore((s) => s.getTotalIncome);
  const getTotalExpenses = useTransactionStore((s) => s.getTotalExpenses);

  // Compute values - will recalculate when transactions/settings change
  const balance = React.useMemo(() => getRunningBalance(), [transactions, settings, getRunningBalance]);
  const todayIncome = React.useMemo(() => getTotalIncome(1), [transactions, getTotalIncome]);
  const todayExpenses = React.useMemo(() => getTotalExpenses(1), [transactions, getTotalExpenses]);
  const netToday = todayIncome - todayExpenses;

  const isPositive = balance >= 0;
  const hasActivityToday = todayIncome > 0 || todayExpenses > 0;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-6">
        {/* Main Balance */}
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground mb-1">
            Current Balance
          </p>
          <h1
            className={cn(
              'text-4xl md:text-5xl font-bold tracking-tight tabular-nums',
              isPositive ? 'text-foreground' : 'text-expense'
            )}
          >
            {formatCurrency(balance)}
          </h1>

          {/* Today's Activity */}
          {hasActivityToday && (
            <div className="flex items-center justify-center gap-1 mt-2">
              {netToday >= 0 ? (
                <TrendingUp className="h-4 w-4 text-income" />
              ) : (
                <TrendingDown className="h-4 w-4 text-expense" />
              )}
              <span
                className={cn(
                  'text-sm font-medium',
                  netToday >= 0 ? 'text-income' : 'text-expense'
                )}
              >
                {formatCurrency(netToday, true)} today
              </span>
            </div>
          )}
        </div>

        {/* Income/Expense Summary */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-income/10">
            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-income/20">
              <ArrowUpRight className="h-5 w-5 text-income" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Today&apos;s Income</p>
              <p className="text-lg font-semibold tabular-nums text-income">
                {formatCurrency(todayIncome)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-expense/10">
            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-expense/20">
              <ArrowDownRight className="h-5 w-5 text-expense" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Today&apos;s Expenses</p>
              <p className="text-lg font-semibold tabular-nums text-expense">
                {formatCurrency(todayExpenses)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
