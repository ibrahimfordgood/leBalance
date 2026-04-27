'use client';

import * as React from 'react';
import { AppShell } from '@/components/lebalance/app-shell';
import { useTransactionStore } from '@/stores/transaction-store';
import { TransactionFiltersBar } from '@/components/lebalance/transaction-filters';
import {
  formatCurrency,
  formatDate,
  formatTime,
  CATEGORY_MAP,
  getDateString,
} from '@/lib/lebalance/constants';
import type { TransactionFilters, Transaction } from '@/lib/lebalance/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Download,
  Trash2,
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

export default function LedgerPage() {
  const [filters, setFilters] = React.useState<TransactionFilters>({});
  const getFilteredTransactions = useTransactionStore((s) => s.getFilteredTransactions);
  const deleteTransaction = useTransactionStore((s) => s.deleteTransaction);
  const transactions = useTransactionStore((s) => s.transactions);

  const filteredTransactions = getFilteredTransactions(filters);

  // Group transactions by date
  const groupedByDate = React.useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const t of filteredTransactions) {
      const dateKey = getDateString(new Date(t.timestamp));
      const existing = groups.get(dateKey) || [];
      groups.set(dateKey, [...existing, t]);
    }
    return groups;
  }, [filteredTransactions]);

  // Calculate totals for filtered results
  const totals = React.useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filteredTransactions) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, net: income - expense };
  }, [filteredTransactions]);

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Date', 'Time', 'Type', 'Category', 'Amount', 'Note'];
    const rows = filteredTransactions.map((t) => [
      formatDate(t.timestamp),
      formatTime(t.timestamp),
      t.type,
      CATEGORY_MAP[t.category]?.label || t.category,
      t.type === 'expense' ? -t.amount : t.amount,
      t.note || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lebalance-export-${getDateString(new Date())}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
    <div className="flex flex-col gap-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Ledger</h1>
        {filteredTransactions.length > 0 && (
          <Button variant="outline" size="sm" onClick={exportToCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        )}
      </div>

      {/* Filters */}
      <TransactionFiltersBar filters={filters} onFiltersChange={setFilters} />

      {/* Summary Cards */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-income/10 border-income/20">
            <CardContent className="p-3 text-center">
              <p className="text-xs text-income/80 mb-1">Income</p>
              <p className="text-sm font-bold text-income tabular-nums">
                {formatCurrency(totals.income)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-expense/10 border-expense/20">
            <CardContent className="p-3 text-center">
              <p className="text-xs text-expense/80 mb-1">Expenses</p>
              <p className="text-sm font-bold text-expense tabular-nums">
                {formatCurrency(totals.expense)}
              </p>
            </CardContent>
          </Card>
          <Card className={cn(
            'border',
            totals.net >= 0 ? 'bg-income/5 border-income/20' : 'bg-expense/5 border-expense/20'
          )}>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Net</p>
              <p className={cn(
                'text-sm font-bold tabular-nums',
                totals.net >= 0 ? 'text-income' : 'text-expense'
              )}>
                {formatCurrency(totals.net, true)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
        {filters.searchQuery || filters.type || filters.category || filters.dateFrom || filters.dateTo
          ? ' found'
          : ''}
      </p>

      {/* Transaction List */}
      {filteredTransactions.length > 0 ? (
        <div className="space-y-4">
          {Array.from(groupedByDate.entries()).map(([dateKey, dayTransactions]) => (
            <div key={dateKey}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2 sticky top-0 bg-background py-1">
                {formatDate(new Date(dateKey).getTime())}
              </h3>
              <Card>
                <CardContent className="p-0 divide-y">
                  {dayTransactions.map((transaction) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      onDelete={() => deleteTransaction(transaction.id)}
                    />
                  ))}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <Receipt className="h-16 w-16 mb-4 opacity-50" />
            <p className="text-lg font-medium mb-1">No transactions found</p>
            <p className="text-sm">
              {transactions.length === 0
                ? 'Start by adding your first transaction'
                : 'Try adjusting your filters'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
    </AppShell>
  );
}

function TransactionRow({
  transaction,
  onDelete,
}: {
  transaction: Transaction;
  onDelete: () => void;
}) {
  const category = CATEGORY_MAP[transaction.category];
  const Icon = category ? ICONS[category.icon] || MoreHorizontal : MoreHorizontal;
  const isIncome = transaction.type === 'income';

  return (
    <div className="flex items-center gap-3 p-4">
      {/* Icon */}
      <div
        className={cn(
          'flex items-center justify-center h-10 w-10 rounded-full shrink-0',
          isIncome ? 'bg-income/10' : 'bg-expense/10'
        )}
      >
        <Icon className={cn('h-5 w-5', isIncome ? 'text-income' : 'text-expense')} />
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {category?.label || transaction.category}
        </p>
        {transaction.note && (
          <p className="text-xs text-muted-foreground truncate">{transaction.note}</p>
        )}
        <p className="text-xs text-muted-foreground">{formatTime(transaction.timestamp)}</p>
      </div>

      {/* Amount */}
      <p
        className={cn(
          'text-sm font-bold tabular-nums shrink-0',
          isIncome ? 'text-income' : 'text-expense'
        )}
      >
        {isIncome ? '+' : '-'}
        {formatCurrency(transaction.amount)}
      </p>

      {/* Delete Button */}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this {transaction.type} of{' '}
              {formatCurrency(transaction.amount)} from your records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
