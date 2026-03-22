import clsx from 'clsx';
import { fmt } from '../../lib/formatters';
import { BUCKET_EMOJI, BUCKET_LABELS, BUCKET_PERCENTS } from '../../lib/budget';
import type { Bucket, BucketSplit } from '../../types';

interface BucketCardProps {
  bucket: Bucket;
  buckets: BucketSplit;
  onClick?: () => void;
}

const BUCKET_COLOR_CLASSES: Record<Bucket, string> = {
  savings: 'text-savings border-savings/30 bg-savings/5',
  needs:   'text-needs border-needs/30 bg-needs/5',
  wants:   'text-wants border-wants/30 bg-wants/5',
  tithes:  'text-tithes border-tithes/30 bg-tithes/5',
};

const BUCKET_GLOW: Record<Bucket, string> = {
  savings: 'shadow-savings/10',
  needs:   'shadow-needs/10',
  wants:   'shadow-wants/10',
  tithes:  'shadow-tithes/10',
};

export function BucketCard({ bucket, buckets, onClick }: BucketCardProps) {
  const balance = buckets[bucket];
  const isEmpty = balance <= 0;

  return (
    <div
      className={clsx(
        'border rounded-2xl p-4 flex flex-col gap-2',
        'transition-all duration-200',
        'shadow-lg',
        BUCKET_COLOR_CLASSES[bucket],
        BUCKET_GLOW[bucket],
        onClick && 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]'
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <span className="text-2xl">{BUCKET_EMOJI[bucket]}</span>
        <span className="text-xs font-semibold opacity-60 uppercase tracking-wider">
          {BUCKET_PERCENTS[bucket]}%
        </span>
      </div>

      <div>
        <p className="text-xs font-medium opacity-70 mb-1">
          {BUCKET_LABELS[bucket]}
        </p>
        <p className={clsx('font-display font-bold text-lg leading-tight', isEmpty && 'opacity-40')}>
          {fmt(balance)}
        </p>
      </div>
    </div>
  );
}
