import clsx from 'clsx';
import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  icon?: string;
  sub?: string;
  accent?: string;
  className?: string;
  children?: ReactNode;
}

export function StatCard({ label, value, icon, sub, accent, className, children }: StatCardProps) {
  return (
    <div className={clsx('card flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <span className="section-title">{label}</span>
        {icon && <span className="text-xl">{icon}</span>}
      </div>
      <p
        className={clsx('font-display font-bold text-xl', accent || 'text-white')}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
      {children}
    </div>
  );
}
