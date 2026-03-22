import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import { monthStart, weekStart } from '../lib/formatters';
import type { Bucket } from '../types';

export function useBudgetStats() {
  const { transactions, buckets } = useAppStore();

  return useMemo(() => {
    const ms = monthStart();
    const ws = weekStart();
    const todayStr = new Date().toISOString().slice(0, 10);

    // Monthly income
    const monthlyIncome = transactions
      .filter(t => t.type === 'income' && t.date >= ms)
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : 0), 0);

    // Monthly expenses
    const monthlySpent = transactions
      .filter(t => t.type === 'expense' && t.date >= ms)
      .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);

    // Weekly expenses
    const weeklyExpenses = transactions
      .filter(t => t.type === 'expense' && t.date >= ws)
      .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);

    // Today's expenses
    const todayExpenses = transactions
      .filter(t => t.type === 'expense' && t.date === todayStr)
      .reduce((sum, t) => sum + (t.type === 'expense' ? t.amount : 0), 0);

    // Spending by category (all time)
    const spendingByCategory: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (t.type === 'expense') {
          spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
        }
      });

    // Spending by category (monthly)
    const monthlySpendingByCategory: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense' && t.date >= ms)
      .forEach(t => {
        if (t.type === 'expense') {
          monthlySpendingByCategory[t.category] = (monthlySpendingByCategory[t.category] || 0) + t.amount;
        }
      });

    // Spending by bucket
    const spendingByBucket: Record<Bucket, number> = {
      savings: 0,
      needs: 0,
      wants: 0,
      tithes: 0,
    };
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        if (t.type === 'expense') {
          spendingByBucket[t.bucket] += t.amount;
        }
      });

    // Total balance
    const totalBalance = buckets.savings + buckets.needs + buckets.wants + buckets.tithes;

    // Total savings ever received (all income * 0.5)
    const totalSavingsReceived = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + (t.type === 'income' ? t.split.savings : 0), 0);

    // Recent 5 transactions
    const recentTransactions = transactions.slice(0, 5);

    return {
      monthlyIncome,
      monthlySpent,
      weeklyExpenses,
      todayExpenses,
      spendingByCategory,
      monthlySpendingByCategory,
      spendingByBucket,
      totalBalance,
      totalSavingsReceived,
      recentTransactions,
    };
  }, [transactions, buckets]);
}
