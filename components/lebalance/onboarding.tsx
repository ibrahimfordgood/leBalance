'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTransactionStore } from '@/stores/transaction-store';
import { APP_CONFIG } from '@/lib/lebalance/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, ArrowRight, Sparkles } from 'lucide-react';

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [balance, setBalance] = React.useState('');
  
  const setInitialBalance = useTransactionStore((s) => s.setInitialBalance);
  const completeOnboarding = useTransactionStore((s) => s.completeOnboarding);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      const num = parseInt(value, 10);
      setBalance(num.toLocaleString());
    } else {
      setBalance('');
    }
  };

  const handleComplete = () => {
    const numBalance = parseFloat(balance.replace(/,/g, '')) || 0;
    setInitialBalance(numBalance);
    completeOnboarding();
    router.push('/dashboard');
  };

  const handleSkip = () => {
    setInitialBalance(0);
    completeOnboarding();
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        {step === 1 && (
          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Wallet className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">{APP_CONFIG.name}</CardTitle>
              <CardDescription className="text-base">
                {APP_CONFIG.tagline}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    1
                  </div>
                  <p>Track every income and expense in seconds</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    2
                  </div>
                  <p>See your real-time balance update instantly</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    3
                  </div>
                  <p>Understand your spending with visual charts</p>
                </div>
              </div>
              
              <Button 
                onClick={() => setStep(2)} 
                className="w-full h-12 text-lg"
              >
                Get Started
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-income/10">
                <Sparkles className="h-8 w-8 text-income" />
              </div>
              <CardTitle className="text-2xl font-bold">Set Your Starting Balance</CardTitle>
              <CardDescription className="text-base">
                How much cash do you have right now?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Current Cash Balance (LE)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-muted-foreground">
                    LE
                  </span>
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={balance}
                    onChange={handleAmountChange}
                    className="pl-14 h-16 text-3xl font-bold tabular-nums text-center"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  This is your starting point. You can always adjust later.
                </p>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={handleComplete} 
                  className="w-full h-12 text-lg"
                >
                  Start Tracking
                  <ArrowRight className="h-5 w-5 ml-2" />
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={handleSkip}
                  className="w-full"
                >
                  Skip for now (start from LE 0)
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-6">
          <div className={`h-2 w-2 rounded-full ${step === 1 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`h-2 w-2 rounded-full ${step === 2 ? 'bg-primary' : 'bg-muted'}`} />
        </div>
      </div>
    </div>
  );
}
