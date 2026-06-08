import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';

describe('feedback states', () => {
  it('renders an empty state with a useful action', () => {
    render(
      <EmptyState
        action={<Button variant="secondary">Reset filters</Button>}
        description="No customer segment matches the selected filters."
        title="No matching customers"
      />,
    );

    expect(
      screen.getByRole('heading', { name: /no matching customers/i }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: /reset filters/i }),
    ).toBeEnabled();
  });

  it('renders an alerting error state with a retry action', () => {
    render(
      <ErrorState
        action={<Button variant="danger">Retry</Button>}
        description="The mock API did not return overview metrics."
        title="Metrics failed to load"
      />,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /retry/i })).toBeEnabled();
  });
});
