import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { useBudgetStats } from '../hooks/useBudgetStats';
import { BucketCard } from '../components/ui/BucketCard';
import { StatCard } from '../components/ui/StatCard';
import { TransactionItem } from '../components/ui/TransactionItem';
import { EmptyState } from '../components/ui/EmptyState';
import { fmt } from '../lib/formatters';
import { MILESTONES } from '../lib/budget';
import { useToastContext } from '../context/ToastContext';
import type { Bucket } from '../types';

const BUCKETS: Bucket[] = ['savings', 'needs', 'wants', 'tithes'];

export function Dashboard() {
  const navigate = useNavigate();
  const { buckets, seenMilestones, markMilestoneSeen } = useAppStore();
  const { monthlyIncome, monthlySpent, weeklyExpenses, totalBalance, recentTransactions } = useBudgetStats();
  const { addToast } = useToastContext();

  // Check for new milestones
  useEffect(() => {
    const savingsBalance = buckets.savings;
    for (const milestone of MILESTONES) {
      if (savingsBalance >= milestone && !seenMilestones.includes(milestone)) {
        markMilestoneSeen(milestone);
        addToast(`🎉 Savings milestone reached: ${fmt(milestone)}!`, 'success');
        break; // Only show one at a time
      }
    }
  }, [buckets.savings, seenMilestones, markMilestoneSeen, addToast]);

  // Next milestone
  const nextMilestone = MILESTONES.find(m => m > buckets.savings);
  const prevMilestone = MILESTONES.filter(m => m <= buckets.savings).pop() ?? 0;
  const milestoneProgress = nextMilestone
    ? ((buckets.savings - prevMilestone) / (nextMilestone - prevMilestone)) * 100
    : 100;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="page-title">
          Hey, Mayas 👋
        </h1>
        <p className="text-muted text-sm mt-1">Here's your financial snapshot</p>
      </div>

      {/* Milestone banner */}
      {nextMilestone && (
        <div className="bg-savings/10 border border-savings/30 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-semibold text-savings uppercase tracking-wider">Savings Goal</p>
              <p className="text-sm font-medium text-white mt-0.5">
                {fmt(buckets.savings)} / {fmt(nextMilestone)}
              </p>
            </div>
            <span className="text-2xl">🎯</span>
          </div>
          <div className="w-full bg-bg rounded-full h-2">
            <div
              className="h-2 rounded-full bg-savings transition-all duration-700"
              style={{ width: `${Math.min(100, milestoneProgress)}%` }}
            />
          </div>
          <p className="text-xs text-muted mt-2">
            {fmt(nextMilestone - buckets.savings)} to next milestone
          </p>
        </div>
      )}

      {/* If all milestones achieved */}
      {!nextMilestone && buckets.savings > 0 && (
        <div className="bg-savings/10 border border-savings/30 rounded-2xl p-4 text-center animate-milestone">
          <p className="text-2xl mb-1">🏆</p>
          <p className="font-display font-bold text-savings">All milestones achieved!</p>
          <p className="text-xs text-muted">You're a savings champion</p>
        </div>
      )}

      {/* Bucket cards */}
      <div>
        <p className="section-title mb-3">Your Buckets</p>
        <div className="grid grid-cols-2 gap-3">
          {BUCKETS.map(bucket => (
            <BucketCard
              key={bucket}
              bucket={bucket}
              buckets={buckets}
              onClick={() => navigate('/expense')}
            />
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Total"
          value={fmt(totalBalance)}
          icon="💼"
          accent="text-white"
          className="col-span-3 sm:col-span-1"
        />
        <StatCard
          label="Month In"
          value={fmt(monthlyIncome)}
          icon="📥"
          accent="text-savings"
        />
        <StatCard
          label="Month Out"
          value={fmt(monthlySpent)}
          icon="📤"
          accent={monthlySpent > monthlyIncome * 0.5 ? 'text-danger' : 'text-wants'}
        />
        <StatCard
          label="Week Spend"
          value={fmt(weeklyExpenses)}
          icon="📅"
          accent="text-needs"
          className="col-span-3 sm:col-span-1"
        />
      </div>

      {/* Recent transactions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="section-title">Recent Activity</p>
          <button
            onClick={() => navigate('/history')}
            className="text-xs text-savings hover:underline"
          >
            View all →
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            icon="📭"
            title="No transactions yet"
            message="Log your first income to get started"
            action={
              <button onClick={() => navigate('/income')} className="btn-primary text-sm py-2 px-4">
                Log Income
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {recentTransactions.map(tx => (
              <TransactionItem key={tx.id} transaction={tx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
