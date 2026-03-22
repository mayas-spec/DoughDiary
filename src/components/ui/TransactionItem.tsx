import clsx from 'clsx';
import type { Transaction } from '../../types';
import { fmt, formatDate } from '../../lib/formatters';
import { BUCKET_LABELS, BUCKET_COLORS, CAT_EMOJI, INCOME_PRESETS } from '../../lib/budget';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete?: (id: string) => void;
  showDelete?: boolean;
}

export function TransactionItem({ transaction, onDelete, showDelete = false }: TransactionItemProps) {
  const isIncome = transaction.type === 'income';

  const icon = isIncome
    ? '💸'
    : CAT_EMOJI[transaction.category] ?? '📦';

  const label = isIncome
    ? INCOME_PRESETS[transaction.incomeType].label
    : transaction.category;

  const sublabel = isIncome
    ? transaction.note || 'Income received'
    : `${BUCKET_LABELS[transaction.bucket]}${transaction.note ? ` • ${transaction.note}` : ''}`;

  const amountColor = isIncome ? 'text-savings' : 'text-danger';
  const amountPrefix = isIncome ? '+' : '-';
  const borderColor = isIncome
    ? 'border-savings/20 hover:border-savings/40'
    : `border-border hover:border-border`;

  return (
    <div
      className={clsx(
        'flex items-start gap-3 p-4 rounded-xl border bg-surface2',
        'transition-all duration-150',
        borderColor
      )}
    >
      <div className="w-9 h-9 rounded-lg bg-surface flex items-center justify-center text-lg shrink-0">
        {icon}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-white text-sm truncate">{label}</p>
            <p className="text-xs text-muted truncate mt-0.5">{sublabel}</p>
          </div>
          <div className="text-right shrink-0">
            <p className={clsx('font-display font-bold text-sm', amountColor)}>
              {amountPrefix}{fmt(transaction.amount)}
            </p>
            <p className="text-xs text-muted mt-0.5">{formatDate(transaction.date)}</p>
          </div>
        </div>

        {!isIncome && (
          <div className="mt-1.5">
            <span
              className="inline-block text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: `${BUCKET_COLORS[transaction.bucket]}18`,
                color: BUCKET_COLORS[transaction.bucket],
              }}
            >
              {BUCKET_LABELS[transaction.bucket]}
            </span>
          </div>
        )}
      </div>

      {showDelete && onDelete && (
        <button
          onClick={() => onDelete(transaction.id)}
          className="text-muted hover:text-danger transition-colors p-1 rounded shrink-0"
          title="Delete transaction"
        >
          🗑️
        </button>
      )}
    </div>
  );
}
