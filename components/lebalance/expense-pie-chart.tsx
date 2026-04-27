'use client';

import * as React from 'react';
import { useTransactionStore } from '@/stores/transaction-store';
import { formatCurrency, formatCurrencyCompact } from '@/lib/lebalance/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { PieChartIcon } from 'lucide-react';

interface ExpensePieChartProps {
  className?: string;
  days?: number;
}

export function ExpensePieChart({ className, days = 30 }: ExpensePieChartProps) {
  // Subscribe to actual data to trigger re-renders
  const transactions = useTransactionStore((s) => s.transactions);
  const getCategoryPieData = useTransactionStore((s) => s.getCategoryPieData);
  const getTotalExpenses = useTransactionStore((s) => s.getTotalExpenses);

  // Compute chart data - will recalculate when transactions change
  const data = React.useMemo(() => getCategoryPieData(days), [transactions, getCategoryPieData, days]);
  const totalExpenses = React.useMemo(() => getTotalExpenses(days), [transactions, getTotalExpenses, days]);

  // Custom label renderer
  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: {
    cx: number;
    cy: number;
    midAngle: number;
    innerRadius: number;
    outerRadius: number;
    percent: number;
  }) => {
    if (percent < 0.05) return null; // Don't show labels for small slices
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-xs font-semibold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-medium">Spending by Category</CardTitle>
        {totalExpenses > 0 && (
          <span className="text-sm font-semibold text-expense tabular-nums">
            {formatCurrencyCompact(totalExpenses)}
          </span>
        )}
      </CardHeader>
      <CardContent className="pb-4">
        {data.length > 0 ? (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomLabel}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload?.[0]) {
                      const item = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-card text-card-foreground p-3 shadow-lg">
                          <p className="text-sm font-medium text-foreground">{item.label}</p>
                          <p className="text-lg font-bold tabular-nums text-foreground">
                            {formatCurrency(item.value)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {((item.value / totalExpenses) * 100).toFixed(1)}% of total
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[220px] text-muted-foreground">
            <PieChartIcon className="h-12 w-12 mb-2 opacity-50" />
            <p className="text-sm">No expenses yet</p>
            <p className="text-xs">Add expenses to see breakdown</p>
          </div>
        )}

        {/* Legend */}
        {data.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {data.slice(0, 6).map((item) => (
              <div key={item.category} className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.fill }}
                />
                <span className="text-xs text-muted-foreground truncate">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center mt-3">
          Last {days} days
        </p>
      </CardContent>
    </Card>
  );
}
