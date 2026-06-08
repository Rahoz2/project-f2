import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cx } from '@/lib/utils/cx';

type FilterBarProps = {
  children: ReactNode;
  className?: string;
  onReset?: () => void;
};

export function FilterBar({ children, className, onReset }: FilterBarProps) {
  return (
    <section
      aria-label="Filters"
      className={cx(
        'flex flex-wrap items-end gap-3 rounded-card border border-ink-950/10 bg-white p-4 shadow-soft',
        className,
      )}
    >
      {children}
      {onReset ? (
        <Button className="ml-auto" onClick={onReset} variant="secondary">
          Reset filters
        </Button>
      ) : null}
    </section>
  );
}

type FilterSelectProps = {
  label: string;
  name: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
};

export function FilterSelect({
  label,
  name,
  onChange,
  options,
  value,
}: FilterSelectProps) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-ink-950">
      {label}
      <select
        className="min-h-11 rounded-control border border-ink-950/12 bg-white px-3 text-sm font-medium outline-none focus:border-mint-400 focus:ring-2 focus:ring-mint-400/35"
        name={name}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
