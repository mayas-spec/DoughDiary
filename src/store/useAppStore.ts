import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bucket, BucketSplit, IncomeType, Transaction, IncomeTransaction, ExpenseTransaction } from '../types';
import { splitIncome, DEFAULT_CATS, INCOME_PRESETS } from '../lib/budget';
import { today } from '../lib/formatters';

interface AppState {
  buckets: BucketSplit;
  transactions: Transaction[];
  categories: string[];
  seenMilestones: number[];

  // Actions
  logIncome: (type: IncomeType, amount: number, note: string, date: string) => IncomeTransaction;
  logExpense: (category: string, bucket: Bucket, amount: number, note: string, date: string) => boolean;
  deleteTransaction: (id: string) => void;
  addCategory: (name: string) => void;
  markMilestoneSeen: (milestone: number) => void;
  resetAll: () => void;
}

const INITIAL_BUCKETS: BucketSplit = {
  savings: 0,
  needs: 0,
  wants: 0,
  tithes: 0,
};

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      buckets: { ...INITIAL_BUCKETS },
      transactions: [],
      categories: [...DEFAULT_CATS],
      seenMilestones: [],

      logIncome: (type, amount, note, date) => {
        const split = splitIncome(amount);
        const preset = INCOME_PRESETS[type];
        const tx: IncomeTransaction = {
          id: generateId(),
          type: 'income',
          label: preset.label,
          incomeType: type,
          amount,
          split,
          note,
          date: date || today(),
          createdAt: Date.now(),
        };

        set(state => ({
          buckets: {
            savings: Math.round((state.buckets.savings + split.savings) * 100) / 100,
            needs:   Math.round((state.buckets.needs   + split.needs)   * 100) / 100,
            wants:   Math.round((state.buckets.wants   + split.wants)   * 100) / 100,
            tithes:  Math.round((state.buckets.tithes  + split.tithes)  * 100) / 100,
          },
          transactions: [tx, ...state.transactions],
        }));

        return tx;
      },

      logExpense: (category, bucket, amount, note, date) => {
        const state = get();
        if (state.buckets[bucket] < amount) {
          return false;
        }

        const tx: ExpenseTransaction = {
          id: generateId(),
          type: 'expense',
          category,
          bucket,
          amount,
          note,
          date: date || today(),
          createdAt: Date.now(),
        };

        set(s => ({
          buckets: {
            ...s.buckets,
            [bucket]: Math.round((s.buckets[bucket] - amount) * 100) / 100,
          },
          transactions: [tx, ...s.transactions],
        }));

        return true;
      },

      deleteTransaction: (id) => {
        const state = get();
        const tx = state.transactions.find(t => t.id === id);
        if (!tx) return;

        set(s => {
          let newBuckets = { ...s.buckets };

          if (tx.type === 'income') {
            // Reverse the split
            newBuckets = {
              savings: Math.round((newBuckets.savings - tx.split.savings) * 100) / 100,
              needs:   Math.round((newBuckets.needs   - tx.split.needs)   * 100) / 100,
              wants:   Math.round((newBuckets.wants   - tx.split.wants)   * 100) / 100,
              tithes:  Math.round((newBuckets.tithes  - tx.split.tithes)  * 100) / 100,
            };
          } else {
            // Reverse the expense — add back to bucket
            newBuckets = {
              ...newBuckets,
              [tx.bucket]: Math.round((newBuckets[tx.bucket] + tx.amount) * 100) / 100,
            };
          }

          return {
            buckets: newBuckets,
            transactions: s.transactions.filter(t => t.id !== id),
          };
        });
      },

      addCategory: (name) => {
        set(s => ({
          categories: s.categories.includes(name) ? s.categories : [...s.categories, name],
        }));
      },

      markMilestoneSeen: (milestone) => {
        set(s => ({
          seenMilestones: s.seenMilestones.includes(milestone)
            ? s.seenMilestones
            : [...s.seenMilestones, milestone],
        }));
      },

      resetAll: () => {
        set({
          buckets: { ...INITIAL_BUCKETS },
          transactions: [],
          categories: [...DEFAULT_CATS],
          seenMilestones: [],
        });
      },
    }),
    {
      name: 'doughdiary',
    }
  )
);
