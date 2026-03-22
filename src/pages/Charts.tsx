import { useState, useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { useAppStore } from '../store/useAppStore';
import { BUCKET_COLORS, BUCKET_LABELS, CAT_EMOJI } from '../lib/budget';
import { fmt, weekStart, monthStart } from '../lib/formatters';
import { EmptyState } from '../components/ui/EmptyState';
import type { Bucket } from '../types';
import clsx from 'clsx';

type FilterPeriod = 'week' | 'month' | 'all';

const BUCKETS: Bucket[] = ['savings', 'needs', 'wants', 'tithes'];

const CHART_COLORS = [
  '#00e5a0', '#5b9cf6', '#f97316', '#a78bfa',
  '#ff4d6d', '#fbbf24', '#34d399', '#60a5fa',
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { name: string; value: number } }>;
}

function CustomPieTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-white">{name}</p>
      <p className="text-savings font-bold">{fmt(value)}</p>
    </div>
  );
}

function CustomBarTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 text-sm shadow-lg">
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-white font-medium">{p.name}:</span>
          <span className="font-bold" style={{ color: BUCKET_COLORS[p.name.toLowerCase() as Bucket] || '#fff' }}>
            {fmt(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Charts() {
  const { transactions } = useAppStore();
  const [period, setPeriod] = useState<FilterPeriod>('month');

  const filteredTxs = useMemo(() => {
    const cutoff = period === 'week' ? weekStart() : period === 'month' ? monthStart() : '2000-01-01';
    return transactions.filter(t => t.date >= cutoff);
  }, [transactions, period]);

  // Category data for pie chart
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredTxs
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (t.type === 'expense') {
          map[t.category] = (map[t.category] || 0) + t.amount;
        }
      });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [filteredTxs]);

  // Bucket data for bar chart
  const bucketData = useMemo(() => {
    const incomeByBucket: Record<Bucket, number> = { savings: 0, needs: 0, wants: 0, tithes: 0 };
    const spentByBucket: Record<Bucket, number> = { savings: 0, needs: 0, wants: 0, tithes: 0 };

    filteredTxs.forEach(t => {
      if (t.type === 'income') {
        incomeByBucket.savings += t.split.savings;
        incomeByBucket.needs   += t.split.needs;
        incomeByBucket.wants   += t.split.wants;
        incomeByBucket.tithes  += t.split.tithes;
      } else {
        spentByBucket[t.bucket] += t.amount;
      }
    });

    return BUCKETS.map(b => ({
      name: BUCKET_LABELS[b],
      Received: Math.round(incomeByBucket[b] * 100) / 100,
      Spent:    Math.round(spentByBucket[b] * 100) / 100,
    }));
  }, [filteredTxs]);

  const hasExpenses = categoryData.length > 0;
  const hasAny = filteredTxs.length > 0;

  const PERIOD_LABELS: Record<FilterPeriod, string> = {
    week: 'This Week',
    month: 'This Month',
    all: 'All Time',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Charts 📈</h1>
        <p className="text-muted text-sm mt-1">Visual breakdown of your finances</p>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2">
        {(['week', 'month', 'all'] as FilterPeriod[]).map(p => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150',
              period === p
                ? 'bg-savings text-bg'
                : 'bg-surface2 text-muted border border-border hover:text-white'
            )}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {!hasAny ? (
        <EmptyState
          icon="📈"
          title="No data for this period"
          message="Log income and expenses to see charts"
        />
      ) : (
        <>
          {/* Pie chart — by category */}
          <div className="card">
            <p className="section-title mb-4">Spending by Category</p>
            {!hasExpenses ? (
              <p className="text-muted text-sm text-center py-4">No expenses in this period</p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {categoryData.map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                      />
                      <span className="text-muted truncate">{CAT_EMOJI[entry.name] ?? '📦'} {entry.name}</span>
                      <span className="ml-auto text-white font-medium shrink-0">{fmt(entry.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Bar chart — by bucket */}
          <div className="card">
            <p className="section-title mb-4">Income vs Spending by Bucket</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={bucketData} barCategoryGap="30%" barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3d" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#6b6b8a', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b6b8a', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={v => `${(v / 1000).toFixed(v >= 1000 ? 1 : 0)}${v >= 1000 ? 'k' : ''}`}
                  width={40}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: '#2a2a3d' }} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', color: '#6b6b8a', paddingTop: '8px' }}
                />
                <Bar dataKey="Received" fill="#00e5a0" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="Spent"    fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>

            {/* Bucket color legend */}
            <div className="flex flex-wrap gap-3 mt-3 justify-center">
              {BUCKETS.map(b => (
                <div key={b} className="flex items-center gap-1.5 text-xs">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: BUCKET_COLORS[b] }} />
                  <span className="text-muted">{BUCKET_LABELS[b]}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
