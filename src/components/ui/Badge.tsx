import type { ComponentPropsWithoutRef } from 'react';

import { cx } from '@/lib/utils/cx';

type BadgeTone = 'neutral' | 'mint' | 'blue' | 'coral' | 'ink';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'border-ink-950/10 bg-white text-slate-700',
  mint: 'border-mint-400/30 bg-mint-400/14 text-ink-950',
  blue: 'border-blue-400/35 bg-blue-400/16 text-pearl-50',
  coral: 'border-coral-400/35 bg-coral-400/14 text-ink-950',
  ink: 'border-ink-950/10 bg-ink-950 text-pearl-50',
};

type BadgeProps = ComponentPropsWithoutRef<'span'> & {
  tone?: BadgeTone;
};

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
