'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTransactionStore } from '@/stores/transaction-store';
import { AppHeader } from '@/components/lebalance/app-header';
import { BottomNav } from '@/components/lebalance/bottom-nav';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const router = useRouter();
  const settings = useTransactionStore((s) => s.settings);
  const [isHydrated, setIsHydrated] = React.useState(false);

  // Wait for store hydration
  React.useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Redirect to onboarding if not completed
  React.useEffect(() => {
    if (isHydrated && !settings.onboardingCompleted) {
      router.replace('/');
    }
  }, [isHydrated, settings.onboardingCompleted, router]);

  // Show loading while checking hydration
  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // If not onboarded, don't render (redirect will happen)
  if (!settings.onboardingCompleted) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-6 pb-20">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
