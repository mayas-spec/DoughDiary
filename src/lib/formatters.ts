import { format, startOfWeek, startOfMonth, subDays } from 'date-fns';

/**
 * Format a number as GHS currency
 * e.g. 1234.56 → "GHS 1,234.56"
 */
export function fmt(amount: number): string {
  return `GHS ${amount.toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a date string (YYYY-MM-DD) or Date to a readable format
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return format(d, 'dd MMM yyyy');
}

/**
 * Format a date string (YYYY-MM-DD) with day of week
 */
export function formatDateFull(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;
  return format(d, 'EEE, dd MMM yyyy');
}

/**
 * Today as YYYY-MM-DD string
 */
export function today(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * One week ago as YYYY-MM-DD string
 */
export function weekAgo(): string {
  return format(subDays(new Date(), 7), 'yyyy-MM-dd');
}

/**
 * Start of current month as YYYY-MM-DD string
 */
export function monthStart(): string {
  return format(startOfMonth(new Date()), 'yyyy-MM-dd');
}

/**
 * Start of current week (Monday) as YYYY-MM-DD string
 */
export function weekStart(): string {
  return format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd');
}

/**
 * Format timestamp to time string
 */
export function formatTime(ts: number): string {
  return format(new Date(ts), 'HH:mm');
}
