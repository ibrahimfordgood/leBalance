'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTransactionStore } from '@/stores/transaction-store';
import { OnboardingFlow } from '@/components/lebalance/onboarding';

export default function Home() {
  const router = useRouter();
  const settings = useTransactionStore((s) => s.settings);
  const [isHydrated, setIsHydrated] = React.useState(false);

  // Wait for store hydration from localStorage
  React.useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Redirect to dashboard if already onboarded
  React.useEffect(() => {
    if (isHydrated && settings.onboardingCompleted) {
      router.replace('/dashboard');
    }
  }, [isHydrated, settings.onboardingCompleted, router]);

  // Show loading while checking hydration
  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // If already onboarded, don't show onboarding (redirect will happen)
  if (settings.onboardingCompleted) {
    return null;
  }

  return <OnboardingFlow />;
}
