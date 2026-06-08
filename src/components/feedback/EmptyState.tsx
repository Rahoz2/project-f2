import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

import { cx } from '@/lib/utils/cx';

type EmptyStateProps = {
  action?: ReactNode;
  className?: string;
  description: string;
  icon?: ReactNode;
  title: string;
};

export function EmptyState({
  action,
  className,
  description,
  icon = <Inbox aria-hidden="true" size={24} />,
  title,
}: EmptyStateProps) {
  return (
    <section
      aria-labelledby="empty-state-title"
      className={cx(
        'grid place-items-center rounded-card border border-dashed border-ink-950/16 bg-white p-8 text-center',
        className,
      )}
    >
      <div className="max-w-md">
        <div className="mx-auto flex size-12 items-center justify-center rounded-control bg-blue-400/16 text-ink-950">
          {icon}
        </div>
        <h2 className="mt-4 text-xl font-semibold" id="empty-state-title">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-700">{description}</p>
        {action ? (
          <div className="mt-5 flex justify-center">{action}</div>
        ) : null}
      </div>
    </section>
  );
}
