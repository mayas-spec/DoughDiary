import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useBudgetStats } from '../hooks/useBudgetStats';
import { fmt, weekStart } from '../lib/formatters';
import { BUCKET_COLORS, BUCKET_LABELS, BUCKET_EMOJI } from '../lib/budget';
import { EmptyState } from '../components/ui/EmptyState';
import type { Bucket } from '../types';
import clsx from 'clsx';

const BUCKETS: Bucket[] = ['savings', 'needs', 'wants', 'tithes'];

function generateCoachCommentary(
  monthlyIncome: number,
  monthlySpent: number,
  weeklyExpenses: number,
  spendingByBucket: Record<Bucket, number>
): string[] {
  const lines: string[] = [];
  const spendRate = monthlyIncome > 0 ? (monthlySpent / monthlyIncome) : 0;

  if (monthlyIncome === 0) {
    lines.push('No income logged this month yet. Start by logging your income to track your splits!');
    return lines;
  }

  // General income/spend ratio
  if (spendRate < 0.3) {
    lines.push(`Outstanding! You've only spent ${Math.round(spendRate * 100)}% of this month's income. Your budgeting discipline is exceptional.`);
  } else if (spendRate < 0.6) {
    lines.push(`Good balance! You've spent ${Math.round(spendRate * 100)}% of income this month. Keep monitoring your wants spending.`);
  } else if (spendRate < 0.9) {
    lines.push(`Watch out! You've spent ${Math.round(spendRate * 100)}% of this month's income. Consider cutting discretionary spending.`);
  } else {
    lines.push(`Alert! You've spent ${Math.round(spendRate * 100)}% of income — you're nearly at your limit. Freeze non-essential spending.`);
  }

  // Wants spending
  const wantsSpent = spendingByBucket.wants;
  if (wantsSpent > monthlyIncome * 0.25) {
    lines.push(`Your Wants spending (${fmt(wantsSpent)}) is high. Try to keep it under 20% of income.`);
  }

  // Weekly check
  const weeklyBudget = monthlyIncome / 4;
  if (weeklyExpenses > weeklyBudget * 0.8) {
    lines.push(`Your weekly spending of ${fmt(weeklyExpenses)} is close to your weekly budget of ${fmt(weeklyBudget)}.`);
  } else if (weeklyExpenses < weeklyBudget * 0.3) {
    lines.push(`Great weekly control! Only ${fmt(weeklyExpenses)} spent this week.`);
  }

  // Tithes
  if (spendingByBucket.tithes === 0 && monthlyIncome > 0) {
    lines.push(`Don't forget your tithes! Giving is part of a balanced budget.`);
  }

  if (lines.length === 0) {
    lines.push('You\'re on track. Keep it up and stay consistent!');
  }

  return lines;
}

export function Summary() {
  const { transactions, buckets } = useAppStore();
  const { monthlyIncome, monthlySpent, weeklyExpenses, spendingByBucket, monthlySpendingByCategory } = useBudgetStats();
  const [refreshKey, setRefreshKey] = useState(0);

  const weeklyTxs = useMemo(() => {
    const ws = weekStart();
    return transactions.filter(t => t.date >= ws);
  }, [transactions, refreshKey]);

  const weeklyIncome = weeklyTxs
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : 0), 0);

  const weeklySpent = weeklyTxs
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);

  const commentary = useMemo(
    () => generateCoachCommentary(monthlyIncome, monthlySpent, weeklyExpenses, spendingByBucket),
    [monthlyIncome, monthlySpent, weeklyExpenses, spendingByBucket, refreshKey]
  );

  // Top spending categories this month
  const topCategories = Object.entries(monthlySpendingByCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const hasData = transactions.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Weekly Summary 📊</h1>
          <p className="text-muted text-sm mt-1">Your money coach analysis</p>
        </div>
        <button
          onClick={() => setRefreshKey(k => k + 1)}
          className="btn-secondary text-sm py-2 px-3"
          title="Refresh"
        >
          🔄 Refresh
        </button>
      </div>

      {!hasData ? (
        <EmptyState
          icon="📊"
          title="No data yet"
          message="Log some income and expenses to see your summary"
        />
      ) : (
        <>
          {/* Coach commentary */}
          <div className="card">
            <div className="flex items-start gap-3">
              <span className="text-3xl">🤖</span>
              <div>
                <p className="font-display font-bold text-white mb-2">Coach Analysis</p>
                <div className="space-y-2">
                  {commentary.map((line, i) => (
                    <p key={i} className="text-sm text-muted leading-relaxed">
                      {i === 0 ? '' : '• '}{line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* This week */}
          <div className="card space-y-4">
            <p className="section-title">This Week</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface2 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">Income</p>
                <p className="font-display font-bold text-savings">{fmt(weeklyIncome)}</p>
              </div>
              <div className="bg-surface2 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">Spent</p>
                <p className={clsx('font-display font-bold', weeklySpent > weeklyIncome ? 'text-danger' : 'text-wants')}>
                  {fmt(weeklySpent)}
                </p>
              </div>
            </div>
          </div>

          {/* This month */}
          <div className="card space-y-4">
            <p className="section-title">This Month</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-surface2 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">Income</p>
                <p className="font-display font-bold text-savings">{fmt(monthlyIncome)}</p>
              </div>
              <div className="bg-surface2 rounded-xl p-3">
                <p className="text-xs text-muted mb-1">Spent</p>
                <p className={clsx('font-display font-bold', monthlySpent > monthlyIncome ? 'text-danger' : 'text-wants')}>
                  {fmt(monthlySpent)}
                </p>
              </div>
            </div>

            {/* Spend rate bar */}
            {monthlyIncome > 0 && (
              <div>
                <div className="flex justify-between text-xs text-muted mb-1">
                  <span>Spend rate</span>
                  <span>{Math.round((monthlySpent / monthlyIncome) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-surface2 rounded-full overflow-hidden">
                  <div
                    className="h-2 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, (monthlySpent / monthlyIncome) * 100)}%`,
                      backgroundColor: monthlySpent / monthlyIncome > 0.8 ? '#ff4d6d' : '#f97316',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bucket spending breakdown */}
          <div className="card space-y-3">
            <p className="section-title">Bucket Spending (All Time)</p>
            {BUCKETS.map(b => {
              const spent = spendingByBucket[b];
              const balance = buckets[b];
              const total = spent + balance;
              const color = BUCKET_COLORS[b];
              return (
                <div key={b} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{BUCKET_EMOJI[b]}</span>
                      <span className="text-sm font-medium text-white">{BUCKET_LABELS[b]}</span>
                    </div>
                    <span className="text-sm font-semibold" style={{ color }}>
                      {fmt(spent)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-surface2 rounded-full overflow-hidden">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: total > 0 ? `${(spent / total) * 100}%` : '0%',
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Top categories */}
          {topCategories.length > 0 && (
            <div className="card space-y-3">
              <p className="section-title">Top Categories (This Month)</p>
              {topCategories.map(([cat, amount]) => (
                <div key={cat} className="flex items-center justify-between">
                  <span className="text-sm text-white">{cat}</span>
                  <span className="font-semibold text-wants text-sm">{fmt(amount)}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
