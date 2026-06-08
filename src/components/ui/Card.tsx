import type { ComponentPropsWithoutRef } from 'react';

import { cx } from '@/lib/utils/cx';

type CardProps = ComponentPropsWithoutRef<'section'>;
type CardSlotProps = ComponentPropsWithoutRef<'div'>;
type CardTitleProps = ComponentPropsWithoutRef<'h3'>;
type CardDescriptionProps = ComponentPropsWithoutRef<'p'>;

export function Card({ className, ...props }: CardProps) {
  return (
    <section
      className={cx(
        'rounded-card border border-ink-950/10 bg-white p-5 shadow-soft',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: CardSlotProps) {
  return <div className={cx('space-y-2', className)} {...props} />;
}

export function CardTitle({ children, className, ...props }: CardTitleProps) {
  return (
    <h3
      className={cx('text-xl font-semibold text-ink-950', className)}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      className={cx('text-sm leading-6 text-slate-700', className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: CardSlotProps) {
  return <div className={cx('mt-4', className)} {...props} />;
}

export function CardFooter({ className, ...props }: CardSlotProps) {
  return (
    <div
      className={cx('mt-5 flex items-center justify-between gap-3', className)}
      {...props}
    />
  );
}
