import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cx } from '@/lib/utils/cx';

type MetricCardProps = {
  className?: string;
  delta: number;
  isLoading?: boolean;
  series?: number[];
  title: string;
  trend: 'up' | 'down';
  value: string;
};

export function MetricCard({
  className,
  delta,
  isLoading = false,
  series = [],
  title,
  trend,
  value,
}: MetricCardProps) {
  if (isLoading) {
    return <Skeleton className={className} variant="card" />;
  }

  return (
    <Card className={cx('min-h-44', className)}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold text-slate-700">{title}</p>
          <span
            className={cx(
              'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold',
              trend === 'up'
                ? 'bg-mint-400/14 text-ink-950'
                : 'bg-coral-400/14 text-ink-950',
            )}
          >
            {trend === 'up' ? (
              <ArrowUpRight aria-hidden="true" size={14} />
            ) : (
              <ArrowDownRight aria-hidden="true" size={14} />
            )}
            {Math.abs(delta).toFixed(1)}%
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <p className="font-mono text-4xl font-semibold tabular-nums">{value}</p>
        <div aria-hidden="true" className="mt-6 flex h-10 items-end gap-1">
          {series.map((point, index) => (
            <span
              className="flex-1 rounded-t bg-blue-400/70"
              key={`${title}-${point}-${index}`}
              style={{ height: `${Math.max(16, point)}%` }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
