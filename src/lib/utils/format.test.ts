import { describe, expect, it } from 'vitest';

import {
  calculateDelta,
  formatCurrency,
  healthScoreLabel,
  serializeFilters,
} from '@/lib/utils/format';

describe('format utilities', () => {
  it('formats currency for dashboard metrics', () => {
    expect(formatCurrency(166000)).toBe('$166,000');
  });

  it('calculates relative delta values', () => {
    expect(calculateDelta(120, 100)).toBe(20);
  });

  it('labels customer health scores', () => {
    expect(healthScoreLabel(82)).toBe('Healthy');
    expect(healthScoreLabel(61)).toBe('Watch');
    expect(healthScoreLabel(38)).toBe('At risk');
  });

  it('serializes only active filters', () => {
    expect(serializeFilters({ plan: 'Enterprise', query: undefined })).toBe(
      'plan=Enterprise',
    );
  });
});
