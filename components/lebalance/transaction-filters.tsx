'use client';

import * as React from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '@/lib/lebalance/constants';
import type { TransactionType, Category, TransactionFilters } from '@/lib/lebalance/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Search, Filter, X, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface TransactionFiltersProps {
  filters: TransactionFilters;
  onFiltersChange: (filters: TransactionFilters) => void;
  className?: string;
}

export function TransactionFiltersBar({
  filters,
  onFiltersChange,
  className,
}: TransactionFiltersProps) {
  const [searchValue, setSearchValue] = React.useState(filters.searchQuery || '');
  const [showFilters, setShowFilters] = React.useState(false);

  // Debounced search
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      onFiltersChange({ ...filters, searchQuery: searchValue || undefined });
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchValue]);

  const allCategories = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

  const hasActiveFilters =
    filters.type ||
    filters.category ||
    filters.dateFrom ||
    filters.dateTo;

  const clearFilters = () => {
    setSearchValue('');
    onFiltersChange({});
  };

  const updateFilter = <K extends keyof TransactionFilters>(
    key: K,
    value: TransactionFilters[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className={cn('space-y-3', className)}>
      {/* Search Bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search transactions..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-9"
          />
          {searchValue && (
            <button
              onClick={() => setSearchValue('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Button
          variant={hasActiveFilters ? 'secondary' : 'outline'}
          size="icon"
          onClick={() => setShowFilters(!showFilters)}
          className={cn(hasActiveFilters && 'bg-primary/10')}
        >
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Filter Options */}
      {showFilters && (
        <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-muted/50">
          {/* Type Filter */}
          <Select
            value={filters.type || 'all'}
            onValueChange={(v) =>
              updateFilter('type', v === 'all' ? undefined : (v as TransactionType))
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select
            value={filters.category || 'all'}
            onValueChange={(v) =>
              updateFilter('category', v === 'all' ? undefined : (v as Category))
            }
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="__expenses_divider" disabled className="text-xs text-muted-foreground">
                -- Expenses --
              </SelectItem>
              {EXPENSE_CATEGORIES.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.label}
                </SelectItem>
              ))}
              <SelectItem value="__income_divider" disabled className="text-xs text-muted-foreground">
                -- Income --
              </SelectItem>
              {INCOME_CATEGORIES.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Date From */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[140px] justify-start">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {filters.dateFrom
                  ? format(new Date(filters.dateFrom), 'MMM d')
                  : 'From'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                onSelect={(date) =>
                  updateFilter('dateFrom', date?.getTime() || undefined)
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Date To */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-[140px] justify-start">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {filters.dateTo
                  ? format(new Date(filters.dateTo), 'MMM d')
                  : 'To'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                onSelect={(date) => {
                  // Set to end of day
                  if (date) {
                    date.setHours(23, 59, 59, 999);
                  }
                  updateFilter('dateTo', date?.getTime() || undefined);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
