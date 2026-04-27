'use client';

import * as React from 'react';
import Link from 'next/link';
import { useTransactionStore } from '@/stores/transaction-store';
import { formatCurrency, formatDateShort, formatTime, CATEGORY_MAP } from '@/lib/lebalance/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  UtensilsCrossed,
  Car,
  Smartphone,
  Zap,
  Home,
  Heart,
  GraduationCap,
  Music,
  Shirt,
  Users,
  Briefcase,
  MoreHorizontal,
  Wallet,
  Store,
  Gift,
  HandCoins,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Transaction } from '@/lib/lebalance/types';

// Icon mapping
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  Car,
  Smartphone,
  Zap,
  Home,
  Heart,
  GraduationCap,
  Music,
  Shirt,
  Users,
  Briefcase,
  MoreHorizontal,
  Wallet,
  Store,
  Gift,
  HandCoins,
  Plus,
};

interface RecentTransactionsProps {
  className?: string;
  limit?: number;
  showViewAll?: boolean;
}

export function RecentTransactions({
  className,
  limit = 5,
  showViewAll = true,
}: RecentTransactionsProps) {
  const transactions = useTransactionStore((s) => s.transactions);
  const recentTransactions = transactions.slice(0, limit);

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">Recent Transactions</CardTitle>
        {showViewAll && transactions.length > 0 && (
          <Button variant="ghost" size="sm" asChild className="text-xs">
            <Link href="/ledger">
              View All
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {recentTransactions.length > 0 ? (
          <div className="space-y-1">
            {recentTransactions.map((transaction) => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Receipt className="h-12 w-12 mb-2 opacity-50" />
            <p className="text-sm">No transactions yet</p>
            <p className="text-xs">Start by adding your first transaction</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TransactionItem({ transaction }: { transaction: Transaction }) {
  const category = CATEGORY_MAP[transaction.category];
  const Icon = category ? ICONS[category.icon] || MoreHorizontal : MoreHorizontal;
  const isIncome = transaction.type === 'income';

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      {/* Icon */}
      <div
        className={cn(
          'flex items-center justify-center h-10 w-10 rounded-full shrink-0',
          isIncome ? 'bg-income/10' : 'bg-expense/10'
        )}
      >
        <Icon
          className={cn('h-5 w-5', isIncome ? 'text-income' : 'text-expense')}
        />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {category?.label || transaction.category}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {transaction.note || formatDateShort(transaction.timestamp)}
        </p>
      </div>

      {/* Amount */}
      <div className="text-right shrink-0">
        <p
          className={cn(
            'text-sm font-semibold tabular-nums',
            isIncome ? 'text-income' : 'text-expense'
          )}
        >
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatTime(transaction.timestamp)}
        </p>
      </div>
    </div>
  );
}

// Compact version for small spaces
export function TransactionList({
  transactions,
  className,
}: {
  transactions: Transaction[];
  className?: string;
}) {
  return (
    <div className={cn('space-y-1', className)}>
      {transactions.map((transaction) => (
        <TransactionItem key={transaction.id} transaction={transaction} />
      ))}
    </div>
  );
}
