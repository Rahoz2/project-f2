import type { ComponentPropsWithoutRef } from 'react';

import { Badge } from '@/components/ui/Badge';
import type { ExperimentStatus } from '@/lib/types';

type StatusBadgeProps = ComponentPropsWithoutRef<'span'> & {
  status:
    | ExperimentStatus
    | 'Healthy'
    | 'Watch'
    | 'At risk'
    | 'low'
    | 'medium'
    | 'high'
    | 'Published'
    | 'Archived';
};

export function StatusBadge({ status, ...props }: StatusBadgeProps) {
  const tone =
    status === 'Running' ||
    status === 'Healthy' ||
    status === 'low' ||
    status === 'Published'
      ? 'mint'
      : status === 'Completed' || status === 'Draft' || status === 'medium'
        ? 'blue'
        : status === 'Paused' ||
            status === 'At risk' ||
            status === 'high' ||
            status === 'Archived'
          ? 'coral'
          : 'neutral';

  return (
    <Badge tone={tone} {...props}>
      <span className="sr-only">Status:</span>
      {status}
    </Badge>
  );
}
