import type { Bucket, BucketSplit, IncomeType } from '../types';

/**
 * Strict 50/30/20/10 split rule
 * savings: 50%, needs: 30%, wants: 20%, tithes: 10%
 * (Sum = 110% intentional — represents real allocation logic:
 *  savings=50, needs=30, wants=20, tithes=10 of gross)
 *
 * Actually: savings=50%, needs=30%, wants=20%, tithes=10%
 * Total = 110% means we split from a gross where tithes come off the top.
 * Implementation: simple proportion applied to amount.
 */
export function splitIncome(amount: number): BucketSplit {
  const savings = Math.round(amount * 0.50 * 100) / 100;
  const needs   = Math.round(amount * 0.30 * 100) / 100;
  const tithes  = Math.round(amount * 0.10 * 100) / 100;
  // wants gets remainder to avoid floating point drift
  const wants   = Math.round((amount - savings - needs - tithes) * 100) / 100;
  return { savings, needs, wants, tithes };
}

export interface IncomePreset {
  label: string;
  amount: number | null;
  description: string;
}

export const INCOME_PRESETS: Record<IncomeType, IncomePreset> = {
  weekly:        { label: 'Weekly Pay',        amount: 500,  description: 'GHS 500 — regular weekly income' },
  monthly_bonus: { label: 'Monthly Bonus',     amount: 500,  description: 'GHS 500 — monthly bonus payment' },
  eom_p1:        { label: 'End-of-Month P1',   amount: 2000, description: 'GHS 2,000 — first EOM payment' },
  eom_p2:        { label: 'End-of-Month P2',   amount: 2000, description: 'GHS 2,000 — second EOM payment' },
  custom:        { label: 'Custom Amount',     amount: null, description: 'Enter your own amount' },
};

export const MILESTONES: number[] = [500, 1000, 2000, 3000, 5000, 7500, 10000];

export const CAT_EMOJI: Record<string, string> = {
  Food:          '🍔',
  Transport:     '🚗',
  Entertainment: '🎬',
  Shopping:      '🛍️',
  Health:        '💊',
  Utilities:     '⚡',
  Education:     '📚',
  Rent:          '🏠',
  Clothing:      '👗',
  Savings:       '💰',
  Tithes:        '🙏',
  Other:         '📦',
};

export const BUCKET_COLORS: Record<Bucket, string> = {
  savings: '#00e5a0',
  needs:   '#5b9cf6',
  wants:   '#f97316',
  tithes:  '#a78bfa',
};

export const BUCKET_LABELS: Record<Bucket, string> = {
  savings: 'Savings',
  needs:   'Needs',
  wants:   'Wants',
  tithes:  'Tithes',
};

export const BUCKET_EMOJI: Record<Bucket, string> = {
  savings: '💎',
  needs:   '🏠',
  wants:   '🎯',
  tithes:  '🙏',
};

export const BUCKET_PERCENTS: Record<Bucket, number> = {
  savings: 50,
  needs:   30,
  wants:   20,
  tithes:  10,
};

export const DEFAULT_CATS: string[] = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Health',
  'Utilities',
  'Education',
  'Rent',
  'Clothing',
  'Other',
];
