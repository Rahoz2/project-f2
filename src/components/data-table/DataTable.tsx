import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cx } from '@/lib/utils/cx';

type DataTableProps = {
  children: ReactNode;
  className?: string;
  density?: 'comfortable' | 'compact';
  isLoading?: boolean;
  pagination?: {
    canNext: boolean;
    canPrevious: boolean;
    label: string;
    onNext: () => void;
    onPrevious: () => void;
  };
  title: string;
  toolbar?: ReactNode;
};

export function DataTable({
  children,
  className,
  density = 'comfortable',
  isLoading = false,
  pagination,
  title,
  toolbar,
}: DataTableProps) {
  return (
    <section
      aria-labelledby={`${title.toLowerCase().replaceAll(' ', '-')}-table-title`}
      className={cx(
        'rounded-card border border-ink-950/10 bg-white shadow-soft',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-950/10 p-4">
        <h2
          className="text-xl font-semibold"
          id={`${title.toLowerCase().replaceAll(' ', '-')}-table-title`}
        >
          {title}
        </h2>
        {toolbar}
      </div>
      <div
        className={cx('overflow-x-auto', density === 'compact' && 'text-sm')}
      >
        {isLoading ? (
          <div className="grid gap-3 p-4">
            <Skeleton variant="line" />
            <Skeleton variant="line" />
            <Skeleton variant="line" />
            <Skeleton variant="line" />
          </div>
        ) : (
          children
        )}
      </div>
      {pagination ? (
        <div className="flex items-center justify-between border-t border-ink-950/10 p-4">
          <Button
            disabled={!pagination.canPrevious}
            onClick={pagination.onPrevious}
            variant="secondary"
          >
            Previous
          </Button>
          <p className="text-sm font-medium text-slate-700">
            {pagination.label}
          </p>
          <Button
            disabled={!pagination.canNext}
            onClick={pagination.onNext}
            variant="secondary"
          >
            Next
          </Button>
        </div>
      ) : null}
    </section>
  );
}
