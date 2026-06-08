import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';

describe('Card', () => {
  it('renders metric-style card content with a title and description', () => {
    render(
      <Card aria-label="Activation metric">
        <CardHeader>
          <CardTitle>Activation</CardTitle>
          <CardDescription>
            Trial teams reaching workspace value.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>72%</p>
        </CardContent>
      </Card>,
    );

    expect(
      screen.getByRole('region', { name: /activation metric/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /activation/i })).toBeVisible();
    expect(screen.getByText('72%')).toBeVisible();
  });
});
