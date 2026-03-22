import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { splitIncome, INCOME_PRESETS } from '../lib/budget';
import { SplitPreview } from '../components/ui/SplitPreview';
import { Modal } from '../components/ui/Modal';
import { fmt, today } from '../lib/formatters';
import { useToastContext } from '../context/ToastContext';
import type { IncomeType, BucketSplit } from '../types';
import clsx from 'clsx';

const INCOME_TYPES: IncomeType[] = ['weekly', 'monthly_bonus', 'eom_p1', 'eom_p2', 'custom'];

export function Income() {
  const { logIncome } = useAppStore();
  const { addToast } = useToastContext();

  const [incomeType, setIncomeType] = useState<IncomeType>('weekly');
  const [customAmount, setCustomAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [successModal, setSuccessModal] = useState(false);
  const [lastSplit, setLastSplit] = useState<BucketSplit | null>(null);
  const [lastAmount, setLastAmount] = useState(0);

  const preset = INCOME_PRESETS[incomeType];
  const rawAmount = incomeType === 'custom' ? parseFloat(customAmount) || 0 : (preset.amount ?? 0);
  const split = rawAmount > 0 ? splitIncome(rawAmount) : { savings: 0, needs: 0, wants: 0, tithes: 0 };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rawAmount <= 0) {
      addToast('Please enter a valid amount', 'error');
      return;
    }

    const tx = logIncome(incomeType, rawAmount, note, date);
    setLastSplit(tx.split);
    setLastAmount(rawAmount);
    setSuccessModal(true);
    setNote('');
    setCustomAmount('');
    addToast(`Income of ${fmt(rawAmount)} logged! 🎉`, 'success');
  }

  function closeModal() {
    setSuccessModal(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Log Income 💸</h1>
        <p className="text-muted text-sm mt-1">Split automatically: 50% Savings · 30% Needs · 20% Wants · 10% Tithes</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Income type */}
        <div>
          <label className="label">Income Type</label>
          <div className="grid grid-cols-1 gap-2">
            {INCOME_TYPES.map(type => {
              const p = INCOME_PRESETS[type];
              const isSelected = incomeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setIncomeType(type)}
                  className={clsx(
                    'flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-150',
                    isSelected
                      ? 'bg-savings/10 border-savings/50 text-white'
                      : 'bg-surface2 border-border text-white hover:border-muted'
                  )}
                >
                  <div>
                    <p className="font-semibold text-sm">{p.label}</p>
                    <p className="text-xs text-muted mt-0.5">{p.description}</p>
                  </div>
                  {p.amount !== null && (
                    <span className={clsx('font-display font-bold text-sm', isSelected ? 'text-savings' : 'text-muted')}>
                      {fmt(p.amount)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom amount */}
        {incomeType === 'custom' && (
          <div>
            <label className="label">Amount (GHS)</label>
            <input
              type="number"
              value={customAmount}
              onChange={e => setCustomAmount(e.target.value)}
              className="input"
              placeholder="Enter amount"
              min="0.01"
              step="0.01"
              autoFocus
            />
          </div>
        )}

        {/* Date */}
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input"
            style={{ colorScheme: 'dark' }}
          />
        </div>

        {/* Note */}
        <div>
          <label className="label">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={e => setNote(e.target.value)}
            className="input"
            placeholder="Add a note…"
            maxLength={100}
          />
        </div>

        {/* Split preview */}
        {rawAmount > 0 && (
          <SplitPreview split={split} total={rawAmount} />
        )}

        <button
          type="submit"
          disabled={rawAmount <= 0}
          className="btn-primary w-full text-base"
        >
          Log Income {rawAmount > 0 ? `— ${fmt(rawAmount)}` : ''}
        </button>
      </form>

      {/* Success Modal */}
      <Modal open={successModal} onClose={closeModal} title="Income Logged! 🎉">
        {lastSplit && (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              {fmt(lastAmount)} has been split across your buckets:
            </p>
            <SplitPreview split={lastSplit} total={lastAmount} />
            <button onClick={closeModal} className="btn-primary w-full">
              Great, thanks!
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
