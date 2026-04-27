'use client';

import * as React from 'react';
import { AppShell } from '@/components/lebalance/app-shell';
import { useTransactionStore } from '@/stores/transaction-store';
import { formatCurrency, APP_CONFIG, formatDate } from '@/lib/lebalance/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Wallet, Trash2, Download, Upload, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SettingsPage() {
  const settings = useTransactionStore((s) => s.settings);
  const transactions = useTransactionStore((s) => s.transactions);
  const setInitialBalance = useTransactionStore((s) => s.setInitialBalance);
  const clearAllTransactions = useTransactionStore((s) => s.clearAllTransactions);
  const resetApp = useTransactionStore((s) => s.resetApp);

  const [editingBalance, setEditingBalance] = React.useState(false);
  const [balanceInput, setBalanceInput] = React.useState('');

  const handleBalanceEdit = () => {
    setBalanceInput(settings.initialBalance.toLocaleString());
    setEditingBalance(true);
  };

  const handleBalanceSave = () => {
    const num = parseFloat(balanceInput.replace(/,/g, '')) || 0;
    setInitialBalance(num);
    setEditingBalance(false);
  };

  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      setBalanceInput(parseInt(value, 10).toLocaleString());
    } else {
      setBalanceInput('');
    }
  };

  // Export data as JSON
  const handleExport = () => {
    const data = {
      version: APP_CONFIG.version,
      exportedAt: new Date().toISOString(),
      settings,
      transactions,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lebalance-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
    <div className="flex flex-col gap-6 pb-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Account Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Initial Balance */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Starting Balance</p>
              <p className="text-xs text-muted-foreground">
                Your initial cash balance
              </p>
            </div>
            {editingBalance ? (
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  value={balanceInput}
                  onChange={handleBalanceChange}
                  className="w-32 text-right"
                  autoFocus
                />
                <Button size="sm" onClick={handleBalanceSave}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingBalance(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={handleBalanceEdit}>
                {formatCurrency(settings.initialBalance)}
              </Button>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <p className="text-sm font-medium">Total Transactions</p>
              <p className="text-xs text-muted-foreground">
                Since {formatDate(settings.createdAt)}
              </p>
            </div>
            <p className="text-lg font-bold tabular-nums">{transactions.length}</p>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Download className="h-5 w-5" />
            Data Management
          </CardTitle>
          <CardDescription>
            Backup and manage your transaction data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={handleExport}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Backup (JSON)
          </Button>

          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
            <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              Your data is stored locally on this device. Export regularly to
              keep a backup.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-base text-destructive flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Irreversible actions. Be careful!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Clear Transactions */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All Transactions
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all transactions?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {transactions.length}{' '}
                  transactions. Your starting balance will be kept. This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={clearAllTransactions}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Clear All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Reset App */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="w-full justify-start"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Reset Entire App
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset entire app?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will delete ALL data including transactions and settings.
                  You will need to go through onboarding again. This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetApp();
                    window.location.href = '/';
                  }}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Reset Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* App Info */}
      <div className="text-center text-xs text-muted-foreground space-y-1 pt-4">
        <p className="font-medium">{APP_CONFIG.name}</p>
        <p>{APP_CONFIG.tagline}</p>
        <p>Version {APP_CONFIG.version}</p>
      </div>
    </div>
    </AppShell>
  );
}
