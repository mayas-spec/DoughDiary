export type Bucket = 'savings' | 'needs' | 'wants' | 'tithes';
export type IncomeType = 'weekly' | 'monthly_bonus' | 'eom_p1' | 'eom_p2' | 'custom';
export type ToastType = 'success' | 'error' | 'warning';

export interface BucketSplit {
  savings: number;
  needs: number;
  wants: number;
  tithes: number;
}

export interface IncomeTransaction {
  id: string;
  type: 'income';
  label: string;
  incomeType: IncomeType;
  amount: number;
  split: BucketSplit;
  note: string;
  date: string;
  createdAt: number;
}

export interface ExpenseTransaction {
  id: string;
  type: 'expense';
  category: string;
  bucket: Bucket;
  amount: number;
  note: string;
  date: string;
  createdAt: number;
}

export type Transaction = IncomeTransaction | ExpenseTransaction;

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}
