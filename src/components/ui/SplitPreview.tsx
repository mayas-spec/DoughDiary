import { fmt } from '../../lib/formatters';
import { BUCKET_LABELS, BUCKET_EMOJI, BUCKET_PERCENTS, BUCKET_COLORS } from '../../lib/budget';
import type { BucketSplit, Bucket } from '../../types';

const BUCKETS: Bucket[] = ['savings', 'needs', 'wants', 'tithes'];

interface SplitPreviewProps {
  split: BucketSplit;
  total: number;
}

export function SplitPreview({ split, total }: SplitPreviewProps) {
  if (total <= 0) return null;

  return (
    <div className="bg-surface2 border border-border rounded-xl overflow-hidden">
      <div className="px-4 py-2 border-b border-border">
        <p className="text-xs font-semibold text-muted uppercase tracking-wider">Split Preview</p>
      </div>
      <div className="divide-y divide-border">
        {BUCKETS.map(bucket => {
          const amount = split[bucket];
          const pct = BUCKET_PERCENTS[bucket];
          const color = BUCKET_COLORS[bucket];
          return (
            <div key={bucket} className="flex items-center gap-3 px-4 py-3">
              <span className="text-lg w-7 text-center">{BUCKET_EMOJI[bucket]}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-white">{BUCKET_LABELS[bucket]}</span>
                  <span className="text-xs text-muted">{pct}%</span>
                </div>
                <div className="w-full bg-bg rounded-full h-1">
                  <div
                    className="h-1 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
              <span className="font-display font-bold text-sm min-w-[90px] text-right" style={{ color }}>
                {fmt(amount)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="px-4 py-3 border-t border-border bg-bg/40 flex justify-between items-center">
        <span className="text-xs text-muted font-medium">Total Income</span>
        <span className="font-display font-bold text-savings">{fmt(total)}</span>
      </div>
    </div>
  );
}
