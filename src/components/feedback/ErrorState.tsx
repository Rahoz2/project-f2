import { AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

import { cx } from '@/lib/utils/cx';

type ErrorStateProps = {
  action?: ReactNode;
  className?: string;
  description: string;
  title: string;
};

export function ErrorState({
  action,
  className,
  description,
  title,
}: ErrorStateProps) {
  return (
    <section
      aria-labelledby="error-state-title"
      className={cx(
        'rounded-card border border-coral-400/25 bg-coral-400/10 p-6',
        className,
      )}
      role="alert"
    >
      <div className="flex gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-control bg-coral-400/16 text-ink-950">
          <AlertTriangle aria-hidden="true" size={22} />
        </div>
        <div>
          <h2 className="text-xl font-semibold" id="error-state-title">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">{description}</p>
          {action ? <div className="mt-5">{action}</div> : null}
        </div>
      </div>
    </section>
  );
}
