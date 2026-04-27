'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';
import { formatCurrencyCompact } from '@/lib/lebalance/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BalanceLineChartProps {
  className?: string;
  days?: number;
}

export function BalanceLineChart({ className, days = 30 }: BalanceLineChartProps) {
  // Subscribe to actual data to trigger re-renders
  const transactions = useTransactionStore((s) => s.transactions);
  const settings = useTransactionStore((s) => s.settings);
  const getBalanceChartData = useTransactionStore((s) => s.getBalanceChartData);
  
  // Compute chart data - will recalculate when transactions/settings change
  const data = React.useMemo(() => getBalanceChartData(days), [transactions, settings, getBalanceChartData, days]);

  // Calculate trend
  const firstBalance = data[0]?.balance ?? 0;
  const lastBalance = data[data.length - 1]?.balance ?? 0;
  const change = lastBalance - firstBalance;
  const changePercent = firstBalance !== 0 ? (change / Math.abs(firstBalance)) * 100 : 0;

  const TrendIcon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;
  const trendColor = change > 0 ? 'text-income' : change < 0 ? 'text-expense' : 'text-muted-foreground';

  // Find min and max for better chart scaling
  const balances = data.map((d) => d.balance);
  const minBalance = Math.min(...balances);
  const maxBalance = Math.max(...balances);
  const padding = (maxBalance - minBalance) * 0.1 || 1000;

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">Balance Trend</CardTitle>
        <div className={cn('flex items-center gap-1 text-sm font-medium', trendColor)}>
          <TrendIcon className="h-4 w-4" />
          <span>
            {change >= 0 ? '+' : ''}
            {changePercent.toFixed(1)}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="h-[200px] w-full">
          {data.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(var(--chart-1))" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(var(--chart-1))" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="oklch(var(--border))"
                  strokeOpacity={0.5}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                  interval="preserveStartEnd"
                  minTickGap={40}
                  className="dark:fill-white"
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: 'oklch(var(--muted-foreground))' }}
                  tickFormatter={formatCurrencyCompact}
                  width={60}
                  domain={[minBalance - padding, maxBalance + padding]}
                  className="dark:fill-white"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.[0]) {
                      const value = payload[0].value as number;
                      return (
                        <div className="rounded-lg border bg-card text-card-foreground p-3 shadow-lg">
                          <p className="text-xs text-muted-foreground">
                            {payload[0].payload.label}
                          </p>
                          <p className="text-lg font-bold tabular-nums text-foreground">
                            {formatCurrencyCompact(value)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="oklch(var(--chart-1))"
                  strokeWidth={2.5}
                  fill="url(#balanceGradient)"
                  dot={false}
                  activeDot={{
                    r: 6,
                    fill: 'oklch(var(--chart-1))',
                    strokeWidth: 2,
                    stroke: 'oklch(var(--card))',
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p className="text-sm">Add transactions to see your balance trend</p>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          Last {days} days
        </p>
      </CardContent>
    </Card>
  );
}
