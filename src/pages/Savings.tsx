import { useAppStore } from '../store/useAppStore';
import { MILESTONES } from '../lib/budget';
import { fmt, formatDate } from '../lib/formatters';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import clsx from 'clsx';

export function Savings() {
  const { buckets, transactions, seenMilestones } = useAppStore();
  const savingsBalance = buckets.savings;

  // All income transactions showing savings contributions
  const savingsTxs = transactions
    .filter(t => t.type === 'income')
    .map(t => ({
      id: t.id,
      date: t.date,
      amount: t.type === 'income' ? t.split.savings : 0,
      label: t.type === 'income' ? t.label : '',
    }));

  // Next milestone
  const nextMilestone = MILESTONES.find(m => m > savingsBalance);
  const prevMilestone = MILESTONES.filter(m => m <= savingsBalance).pop() ?? 0;
  const milestoneProgress = nextMilestone
    ? ((savingsBalance - prevMilestone) / (nextMilestone - prevMilestone)) * 100
    : 100;

  // Total ever saved (all splits)
  const totalEverReceived = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + (t.type === 'income' ? t.split.savings : 0), 0);

  // Total withdrawn from savings
  const totalWithdrawn = transactions
    .filter(t => t.type === 'expense' && t.bucket === 'savings')
    .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Savings 💎</h1>
        <p className="text-muted text-sm mt-1">50% of every income goes here automatically</p>
      </div>

      {/* Main balance card */}
      <div className="bg-savings/10 border border-savings/30 rounded-2xl p-6">
        <p className="text-xs font-semibold text-savings uppercase tracking-wider mb-1">Current Balance</p>
        <p className="font-display text-4xl font-bold text-white">{fmt(savingsBalance)}</p>
        <div className="flex gap-4 mt-4">
          <div>
            <p className="text-xs text-muted">Total Received</p>
            <p className="text-sm font-semibold text-savings">{fmt(totalEverReceived)}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Total Withdrawn</p>
            <p className="text-sm font-semibold text-danger">{fmt(totalWithdrawn)}</p>
          </div>
        </div>
      </div>

      {/* Next milestone progress */}
      {nextMilestone ? (
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <p className="section-title">Next Milestone</p>
            <span className="text-xl">🎯</span>
          </div>
          <div className="flex items-baseline justify-between">
            <p className="font-display font-bold text-xl text-white">{fmt(nextMilestone)}</p>
            <p className="text-sm text-muted">{fmt(nextMilestone - savingsBalance)} to go</p>
          </div>
          <ProgressBar
            value={savingsBalance - prevMilestone}
            max={nextMilestone - prevMilestone}
            color="#00e5a0"
            height="lg"
          />
          <p className="text-xs text-muted">{Math.round(milestoneProgress)}% of the way there</p>
        </div>
      ) : (
        <div className="card text-center py-4 animate-milestone">
          <p className="text-4xl mb-2">🏆</p>
          <p className="font-display font-bold text-savings text-lg">All Milestones Achieved!</p>
          <p className="text-xs text-muted mt-1">You've reached {fmt(10000)}+. Legendary.</p>
        </div>
      )}

      {/* Milestones list */}
      <div className="card space-y-3">
        <p className="section-title">Milestone Roadmap</p>
        <div className="space-y-2">
          {MILESTONES.map(m => {
            const achieved = savingsBalance >= m;
            const seen = seenMilestones.includes(m);
            const isCurrent = m === nextMilestone;

            return (
              <div
                key={m}
                className={clsx(
                  'flex items-center gap-3 p-3 rounded-xl border transition-all',
                  achieved
                    ? 'bg-savings/10 border-savings/30'
                    : isCurrent
                    ? 'bg-surface2 border-border border-dashed'
                    : 'bg-surface2 border-transparent opacity-50'
                )}
              >
                <span className="text-xl shrink-0">
                  {achieved ? '✅' : isCurrent ? '🎯' : '⬜'}
                </span>
                <div className="flex-1">
                  <p className={clsx('font-display font-bold text-sm', achieved ? 'text-savings' : 'text-muted')}>
                    {fmt(m)}
                  </p>
                  {isCurrent && (
                    <div className="mt-1">
                      <ProgressBar
                        value={savingsBalance - prevMilestone}
                        max={m - prevMilestone}
                        color="#00e5a0"
                        height="sm"
                      />
                    </div>
                  )}
                </div>
                {achieved && (
                  <span className="text-xs text-savings font-semibold shrink-0">
                    {seen ? 'Reached! 🎉' : 'Unlocked'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Savings contributions history */}
      <div className="space-y-3">
        <p className="section-title">Contributions History</p>
        {savingsTxs.length === 0 ? (
          <EmptyState
            icon="💎"
            title="No contributions yet"
            message="Log income to see savings contributions here"
          />
        ) : (
          <div className="space-y-2">
            {savingsTxs.map(tx => (
              <div
                key={tx.id}
                className="flex items-center justify-between p-4 bg-surface2 border border-border rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">💸</span>
                  <div>
                    <p className="text-sm font-medium text-white">{tx.label}</p>
                    <p className="text-xs text-muted">{formatDate(tx.date)}</p>
                  </div>
                </div>
                <p className="font-display font-bold text-savings text-sm">+{fmt(tx.amount)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
