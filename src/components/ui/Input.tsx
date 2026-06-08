import type { ComponentPropsWithoutRef } from 'react';
import { useId } from 'react';

import { cx } from '@/lib/utils/cx';

type InputProps = Omit<ComponentPropsWithoutRef<'input'>, 'size'> & {
  description?: string;
  error?: string;
  label: string;
};

export function Input({
  className,
  description,
  error,
  id,
  label,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-description` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="grid gap-2">
      <label className="text-sm font-semibold text-ink-950" htmlFor={inputId}>
        {label}
      </label>
      <input
        aria-describedby={cx(descriptionId, errorId) || undefined}
        aria-invalid={error ? true : undefined}
        className={cx(
          'min-h-11 rounded-control border border-ink-950/12 bg-white px-3 text-sm text-ink-950 outline-none transition placeholder:text-slate-700/55 focus:border-mint-400 focus:ring-2 focus:ring-mint-400/35',
          error &&
            'border-coral-400 focus:border-coral-400 focus:ring-coral-400/30',
          className,
        )}
        id={inputId}
        {...props}
      />
      {description ? (
        <p className="text-sm text-slate-700" id={descriptionId}>
          {description}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm font-medium text-coral-400" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
