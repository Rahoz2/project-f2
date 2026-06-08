import type { ReactNode } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { ErrorState } from '@/components/feedback/ErrorState';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

type ChartCardProps = {
  actions?: ReactNode;
  caption: string;
  children: ReactNode;
  description?: string;
  empty?: boolean;
  error?: string;
  isLoading?: boolean;
  title: string;
};

export function ChartCard({
  actions,
  caption,
  children,
  description,
  empty = false,
  error,
  isLoading = false,
  title,
}: ChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            {description ? (
              <CardDescription>{description}</CardDescription>
            ) : null}
          </div>
          {actions}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton variant="chart" /> : null}
        {!isLoading && error ? (
          <ErrorState description={error} title={`${title} failed to load`} />
        ) : null}
        {!isLoading && !error && empty ? (
          <EmptyState
            description="Adjust filters or clear the current view to return matching data."
            title="No data for this view"
          />
        ) : null}
        {!isLoading && !error && !empty ? (
          <>
            <figure>
              {children}
              <figcaption className="mt-3 text-sm text-slate-700">
                {caption}
              </figcaption>
            </figure>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
