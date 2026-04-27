'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  CATEGORY_MAP,
} from '@/lib/lebalance/constants';
import type { TransactionType, Category } from '@/lib/lebalance/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  Plus,
  Minus,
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
} from 'lucide-react';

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

interface QuickEntryFormProps {
  className?: string;
}

export function QuickEntryForm({ className }: QuickEntryFormProps) {
  const [open, setOpen] = React.useState(false);
  const [type, setType] = React.useState<TransactionType>('expense');
  const [amount, setAmount] = React.useState('');
  const [category, setCategory] = React.useState<Category | null>(null);
  const [note, setNote] = React.useState('');

  const addTransaction = useTransactionStore((s) => s.addTransaction);

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numAmount = parseFloat(amount.replace(/,/g, ''));
    if (!numAmount || numAmount <= 0 || !category) return;

    addTransaction(type, numAmount, category, note || undefined);

    // Reset form
    setAmount('');
    setCategory(null);
    setNote('');
    setOpen(false);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow only numbers and format with commas
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      const num = parseInt(value, 10);
      setAmount(num.toLocaleString());
    } else {
      setAmount('');
    }
  };

  const isValid = parseFloat(amount.replace(/,/g, '')) > 0 && category !== null;

  return (
    <div className={className}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold gap-2 shadow-lg"
          >
            <Plus className="h-5 w-5" />
            Add Transaction
          </Button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type Toggle */}
            <Tabs
              value={type}
              onValueChange={(v) => {
                setType(v as TransactionType);
                setCategory(null);
              }}
              className="w-full"
            >
              <TabsList className="w-full grid grid-cols-2">
                <TabsTrigger
                  value="expense"
                  className="data-[state=active]:bg-expense data-[state=active]:text-expense-foreground"
                >
                  <Minus className="h-4 w-4 mr-2" />
                  Expense
                </TabsTrigger>
                <TabsTrigger
                  value="income"
                  className="data-[state=active]:bg-income data-[state=active]:text-income-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Income
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Amount Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Amount (LE)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">
                  LE
                </span>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={amount}
                  onChange={handleAmountChange}
                  className="pl-12 h-14 text-2xl font-bold tabular-nums text-center"
                  autoFocus
                />
              </div>
            </div>

            {/* Category Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((cat) => {
                  const Icon = ICONS[cat.icon] || MoreHorizontal;
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={cn(
                        'flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-all',
                        isSelected
                          ? type === 'expense'
                            ? 'border-expense bg-expense/10'
                            : 'border-income bg-income/10'
                          : 'border-transparent bg-muted/50 hover:bg-muted'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-5 w-5',
                          isSelected
                            ? type === 'expense'
                              ? 'text-expense'
                              : 'text-income'
                            : 'text-muted-foreground'
                        )}
                      />
                      <span className="text-xs font-medium text-center line-clamp-1">
                        {cat.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Note (optional)
              </label>
              <Input
                type="text"
                placeholder="What was this for?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={100}
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={!isValid}
              size="lg"
              className={cn(
                'w-full h-14 text-lg font-semibold',
                type === 'expense'
                  ? 'bg-expense hover:bg-expense/90'
                  : 'bg-income hover:bg-income/90'
              )}
            >
              {type === 'expense' ? (
                <>
                  <Minus className="h-5 w-5 mr-2" />
                  Record Expense
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 mr-2" />
                  Record Income
                </>
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Quick action buttons for common categories
export function QuickActionButtons({ className }: { className?: string }) {
  const [selectedCategory, setSelectedCategory] = React.useState<{
    category: Category;
    type: TransactionType;
  } | null>(null);
  const [amount, setAmount] = React.useState('');
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const addTransaction = useTransactionStore((s) => s.addTransaction);

  const quickCategories = [
    { ...CATEGORY_MAP['food'], type: 'expense' as const },
    { ...CATEGORY_MAP['transport'], type: 'expense' as const },
    { ...CATEGORY_MAP['airtime'], type: 'expense' as const },
    { ...CATEGORY_MAP['salary'], type: 'income' as const },
  ];

  const handleQuickAdd = (cat: (typeof quickCategories)[0]) => {
    setSelectedCategory({ category: cat.id, type: cat.type });
    setAmount('');
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory) return;

    const numAmount = parseFloat(amount.replace(/,/g, ''));
    if (!numAmount || numAmount <= 0) return;

    addTransaction(selectedCategory.type, numAmount, selectedCategory.category);
    setDialogOpen(false);
    setAmount('');
    setSelectedCategory(null);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value) {
      const num = parseInt(value, 10);
      setAmount(num.toLocaleString());
    } else {
      setAmount('');
    }
  };

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <p className="text-xs font-medium text-muted-foreground mb-3">
          Quick Add
        </p>
        <div className="grid grid-cols-4 gap-2">
          {quickCategories.map((cat) => {
            const Icon = ICONS[cat.icon] || MoreHorizontal;
            return (
              <button
                key={cat.id}
                onClick={() => handleQuickAdd(cat)}
                className={cn(
                  'flex flex-col items-center gap-1 p-3 rounded-lg transition-all',
                  cat.type === 'expense'
                    ? 'bg-expense/10 hover:bg-expense/20'
                    : 'bg-income/10 hover:bg-income/20'
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5',
                    cat.type === 'expense' ? 'text-expense' : 'text-income'
                  )}
                />
                <span className="text-xs font-medium">
                  {cat.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {selectedCategory && CATEGORY_MAP[selectedCategory.category]?.label}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">
                LE
              </span>
              <Input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={handleAmountChange}
                className="pl-12 h-14 text-2xl font-bold tabular-nums text-center"
                autoFocus
              />
            </div>
            <Button
              type="submit"
              disabled={!parseFloat(amount.replace(/,/g, ''))}
              size="lg"
              className={cn(
                'w-full',
                selectedCategory?.type === 'expense'
                  ? 'bg-expense hover:bg-expense/90'
                  : 'bg-income hover:bg-income/90'
              )}
            >
              Save
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
