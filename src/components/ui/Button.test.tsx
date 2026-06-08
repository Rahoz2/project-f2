import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Button } from '@/components/ui/Button';

describe('Button', () => {
  it('renders a primary button with an accessible name', () => {
    render(<Button>Open live demo</Button>);

    expect(
      screen.getByRole('button', { name: /open live demo/i }),
    ).toBeInTheDocument();
  });

  it('supports keyboard focus visibility', async () => {
    const user = userEvent.setup();
    render(<Button variant="secondary">View architecture</Button>);

    await user.tab();

    expect(
      screen.getByRole('button', { name: /view architecture/i }),
    ).toHaveFocus();
  });
});
