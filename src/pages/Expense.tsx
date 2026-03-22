import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { BUCKET_COLORS, BUCKET_LABELS, BUCKET_EMOJI, CAT_EMOJI } from '../lib/budget';
import { fmt, today } from '../lib/formatters';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useToastContext } from '../context/ToastContext';
import type { Bucket } from '../types';
import clsx from 'clsx';

const BUCKETS: Bucket[] = ['savings', 'needs', 'wants', 'tithes'];

export function Expense() {
  const { buckets, categories, logExpense, addCategory } = useAppStore();
  const { addToast } = useToastContext();

  const [category, setCategory] = useState(categories[0] ?? 'Food');
  const [bucket, setBucket] = useState<Bucket>('needs');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [newCat, setNewCat] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);

  const parsedAmount = parseFloat(amount) || 0;
  const bucketBalance = buckets[bucket];
  const isInsufficient = parsedAmount > 0 && parsedAmount > bucketBalance;

  // Total across all buckets for progress bars
  const totalIncome = buckets.savings + buckets.needs + buckets.wants + buckets.tithes;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (parsedAmount <= 0) {
      addToast('Enter a valid amount', 'error');
      return;
    }
    if (isInsufficient) {
      addToast(`Insufficient ${BUCKET_LABELS[bucket]} balance! You have ${fmt(bucketBalance)}`, 'error');
      return;
    }

    const ok = logExpense(category, bucket, parsedAmount, note, date);
    if (!ok) {
      addToast(`Insufficient ${BUCKET_LABELS[bucket]} balance!`, 'error');
      return;
    }

    addToast(`Expense of ${fmt(parsedAmount)} logged from ${BUCKET_LABELS[bucket]}`, 'success');
    setAmount('');
    setNote('');
  }

  function handleAddCategory() {
    const name = newCat.trim();
    if (!name) return;
    addCategory(name);
    setCategory(name);
    setNewCat('');
    setShowAddCat(false);
    addToast(`Category "${name}" added`, 'success');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Log Expense 🛒</h1>
        <p className="text-muted text-sm mt-1">Deducted strictly from your chosen bucket</p>
      </div>

      {/* Bucket status */}
      <div className="card space-y-3">
        <p className="section-title">Bucket Status</p>
        {BUCKETS.map(b => {
          const bal = buckets[b];
          const color = BUCKET_COLORS[b];
          const isSelected = b === bucket;
          return (
            <div
              key={b}
              className={clsx(
                'p-3 rounded-xl border cursor-pointer transition-all duration-150',
                isSelected
                  ? 'border-opacity-60 bg-surface2'
                  : 'border-transparent hover:bg-surface2'
              )}
              style={isSelected ? { borderColor: color } : {}}
              onClick={() => setBucket(b)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span>{BUCKET_EMOJI[b]}</span>
                  <span className="text-sm font-medium text-white">{BUCKET_LABELS[b]}</span>
                  {isSelected && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: `${color}20`, color }}>
                      selected
                    </span>
                  )}
                </div>
                <span
                  className="font-display font-bold text-sm"
                  style={{ color: bal > 0 ? color : '#ff4d6d' }}
                >
                  {fmt(bal)}
                </span>
              </div>
              <ProgressBar
                value={bal}
                max={Math.max(totalIncome * 0.5, bal, 1)}
                color={color}
                height="sm"
              />
            </div>
          );
        })}
      </div>

      {/* Expense form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="label">Category</label>
            <button
              type="button"
              onClick={() => setShowAddCat(v => !v)}
              className="text-xs text-savings hover:underline"
            >
              {showAddCat ? 'Cancel' : '+ Add new'}
            </button>
          </div>

          {showAddCat ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newCat}
                onChange={e => setNewCat(e.target.value)}
                className="input flex-1"
                placeholder="Category name"
                maxLength={30}
                autoFocus
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddCategory(); } }}
              />
              <button type="button" onClick={handleAddCategory} className="btn-secondary px-4">
                Add
              </button>
            </div>
          ) : (
            <div className="relative">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="select pr-8"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {CAT_EMOJI[cat] ?? '📦'} {cat}
                  </option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none">▾</span>
            </div>
          )}
        </div>

        {/* Bucket selector */}
        <div>
          <label className="label">Pay from Bucket</label>
          <div className="grid grid-cols-2 gap-2">
            {BUCKETS.map(b => {
              const color = BUCKET_COLORS[b];
              const isSelected = b === bucket;
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBucket(b)}
                  className={clsx(
                    'flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all duration-150',
                    isSelected ? 'text-white' : 'border-border text-muted hover:text-white hover:border-muted'
                  )}
                  style={isSelected ? { borderColor: color, backgroundColor: `${color}15`, color } : {}}
                >
                  <span>{BUCKET_EMOJI[b]}</span>
                  <span>{BUCKET_LABELS[b]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount (GHS)</label>
          <input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className={clsx('input', isInsufficient && 'border-danger focus:border-danger')}
            placeholder="0.00"
            min="0.01"
            step="0.01"
          />
          {isInsufficient && (
            <p className="text-danger text-xs mt-1 flex items-center gap-1">
              ⚠️ Insufficient balance. Available: {fmt(bucketBalance)}
            </p>
          )}
        </div>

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
            placeholder="What was this for?"
            maxLength={100}
          />
        </div>

        <button
          type="submit"
          disabled={parsedAmount <= 0 || isInsufficient}
          className={clsx(
            'w-full font-semibold py-3 px-6 rounded-xl transition-all duration-150',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            isInsufficient
              ? 'bg-danger text-white'
              : 'btn-primary'
          )}
        >
          {isInsufficient
            ? `⚠️ Insufficient ${BUCKET_LABELS[bucket]} Balance`
            : `Log Expense${parsedAmount > 0 ? ` — ${fmt(parsedAmount)}` : ''}`
          }
        </button>
      </form>
    </div>
  );
}
