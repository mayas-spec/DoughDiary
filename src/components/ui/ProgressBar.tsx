import clsx from 'clsx';

interface ProgressBarProps {
  value: number;      // current value
  max: number;        // max value
  color?: string;     // hex color
  className?: string;
  showLabel?: boolean;
  height?: 'sm' | 'md' | 'lg';
}

export function ProgressBar({ value, max, color = '#00e5a0', className, showLabel = false, height = 'md' }: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  const heightClass = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  }[height];

  return (
    <div className={clsx('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between text-xs text-muted mb-1">
          <span>{Math.round(pct)}%</span>
        </div>
      )}
      <div className={clsx('w-full bg-surface2 rounded-full overflow-hidden', heightClass)}>
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
