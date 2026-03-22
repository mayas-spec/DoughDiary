import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { TransactionItem } from '../components/ui/TransactionItem';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useToastContext } from '../context/ToastContext';
import { fmt } from '../lib/formatters';
import clsx from 'clsx';

type FilterType = 'all' | 'income' | 'expense';

export function History() {
  const { transactions, deleteTransaction } = useAppStore();
  const { addToast } = useToastContext();
  const [filter, setFilter] = useState<FilterType>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const txToDelete = deleteId ? transactions.find(t => t.id === deleteId) : null;

  const filtered = transactions.filter(t => {
    if (filter === 'income' && t.type !== 'income') return false;
    if (filter === 'expense' && t.type !== 'expense') return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (t.type === 'income') {
        return t.label.toLowerCase().includes(q) || t.note.toLowerCase().includes(q);
      } else {
        return t.category.toLowerCase().includes(q) || t.note.toLowerCase().includes(q);
      }
    }

    return true;
  });

  function handleDelete() {
    if (!deleteId) return;
    deleteTransaction(deleteId);
    addToast('Transaction deleted and bucket reversed', 'warning');
    setDeleteId(null);
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + (t.type === 'income' ? t.amount : 0), 0);
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">History 📋</h1>
        <p className="text-muted text-sm mt-1">{transactions.length} total transactions</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <p className="section-title">Total In</p>
          <p className="font-display font-bold text-savings mt-1">{fmt(totalIncome)}</p>
        </div>
        <div className="card">
          <p className="section-title">Total Out</p>
          <p className="font-display font-bold text-danger mt-1">{fmt(totalExpense)}</p>
        </div>
      </div>

      {/* Search */}
      <input
        type="text"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        className="input"
        placeholder="🔍 Search transactions…"
      />

      {/* Filter chips */}
      <div className="flex gap-2">
        {(['all', 'income', 'expense'] as FilterType[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              'px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all duration-150',
              filter === f
                ? 'bg-savings text-bg'
                : 'bg-surface2 text-muted border border-border hover:text-white'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Transaction list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="📭"
          title="No transactions"
          message={
            searchQuery
              ? `No results for "${searchQuery}"`
              : transactions.length === 0
              ? 'Log income or expenses to see them here'
              : 'No transactions match this filter'
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map(tx => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              showDelete
              onDelete={id => setDeleteId(id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirm modal */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Transaction?"
        size="sm"
      >
        {txToDelete && (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              This will permanently delete this transaction and reverse its effect on your buckets.
            </p>
            <div className="bg-surface2 border border-border rounded-xl p-3 text-sm">
              <p className="text-white font-medium">
                {txToDelete.type === 'income' ? txToDelete.label : txToDelete.category}
              </p>
              <p className="text-muted mt-0.5">
                {txToDelete.type === 'income' ? '+' : '-'}{fmt(txToDelete.amount)}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={handleDelete} className="btn-danger flex-1">
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
