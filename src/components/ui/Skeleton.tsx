import type { ComponentPropsWithoutRef } from 'react';

import { cx } from '@/lib/utils/cx';

type SkeletonVariant = 'block' | 'card' | 'chart' | 'line';

type SkeletonProps = ComponentPropsWithoutRef<'div'> & {
  variant?: SkeletonVariant;
};

const variantClasses: Record<SkeletonVariant, string> = {
  block: 'h-16',
  card: 'h-40 rounded-card',
  chart: 'h-72 rounded-card',
  line: 'h-4 rounded-full',
};

export function Skeleton({
  className,
  variant = 'block',
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        'animate-pulse rounded-control bg-ink-950/8',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
