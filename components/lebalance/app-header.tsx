'use client';

import * as React from 'react';
import Link from 'next/link';
import { APP_CONFIG } from '@/lib/lebalance/constants';
import { useTransactionStore } from '@/stores/transaction-store';
import { Button } from '@/components/ui/button';
import { Wallet, Moon, Sun, Cloud, CloudOff, RefreshCw, CloudAlert } from 'lucide-react';
import { useTheme } from 'next-themes';

export function AppHeader() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const syncStatus = useTransactionStore((s) => s.syncStatus);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const syncIcon =
    syncStatus === 'syncing' ? (
      <RefreshCw className="h-4 w-4 animate-spin text-muted-foreground" />
    ) : syncStatus === 'offline' ? (
      <CloudOff className="h-4 w-4 text-muted-foreground" />
    ) : syncStatus === 'error' ? (
      <CloudAlert className="h-4 w-4 text-destructive" />
    ) : syncStatus === 'synced' ? (
      <Cloud className="h-4 w-4 text-muted-foreground" />
    ) : null;

  const syncLabel =
    syncStatus === 'syncing'
      ? 'Syncing…'
      : syncStatus === 'offline'
        ? "Offline — you're working locally"
        : syncStatus === 'error'
          ? 'Cloud sync failed, will retry'
          : syncStatus === 'synced'
            ? 'Synced to cloud'
            : '';

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex items-center justify-between h-14 px-4 max-w-2xl mx-auto">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Wallet className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">{APP_CONFIG.name}</span>
        </Link>

        <div className="flex items-center gap-1">
          {mounted && syncIcon && (
            <span
              title={syncLabel}
              aria-label={syncLabel}
              className="flex h-9 w-9 items-center justify-center"
            >
              {syncIcon}
            </span>
          )}
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
