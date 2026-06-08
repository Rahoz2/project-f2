import { RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ChartCard } from '@/components/ui/ChartCard';
import { FilterBar, FilterSelect } from '@/components/ui/FilterBar';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFunnels } from '@/lib/api/hooks';
import { formatCompactNumber } from '@/lib/utils/format';

const defaultFilters = {
  channel: 'All channels',
  dateRange: 'Last 30 days',
  plan: 'All plans',
  region: 'All regions',
};

export default function FunnelsPage() {
  const [searchParams, setSearchParams] = useSearchParams(defaultFilters);
  const funnels = useFunnels(searchParams);

  function updateFilter(key: keyof typeof defaultFilters, value: string) {
    const next = new URLSearchParams(searchParams);
    next.set(key, value);
    setSearchParams(next);
  }

  if (funnels.isLoading) {
    return (
      <div className="grid gap-5">
        <Skeleton variant="card" />
        <Skeleton variant="chart" />
      </div>
    );
  }

  if (funnels.isError) {
    return (
      <ErrorState
        action={
          <Button onClick={() => void funnels.refetch()}>
            <RotateCcw aria-hidden="true" size={17} />
            Retry funnels
          </Button>
        }
        description={funnels.error.message}
        title="Funnel analytics failed to load"
      />
    );
  }

  const data = funnels.data;

  if (!data) {
    return null;
  }

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
          Funnel analytics
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          Pricing-to-conversion journey
        </h1>
        <p className="mt-2 max-w-2xl text-slate-700">
          Compare conversion quality between SMB and Enterprise segments using
          URL-synced filters.
        </p>
      </header>

      <FilterBar onReset={() => setSearchParams(defaultFilters)}>
        <FilterSelect
          label="Date range"
          name="dateRange"
          onChange={(value) => updateFilter('dateRange', value)}
          options={['Last 7 days', 'Last 30 days', 'Last 90 days']}
          value={searchParams.get('dateRange') ?? defaultFilters.dateRange}
        />
        <FilterSelect
          label="Channel"
          name="channel"
          onChange={(value) => updateFilter('channel', value)}
          options={['All channels', 'Paid search', 'Organic', 'Lifecycle']}
          value={searchParams.get('channel') ?? defaultFilters.channel}
        />
        <FilterSelect
          label="Region"
          name="region"
          onChange={(value) => updateFilter('region', value)}
          options={['All regions', 'NA', 'EMEA', 'APAC', 'LATAM']}
          value={searchParams.get('region') ?? defaultFilters.region}
        />
        <FilterSelect
          label="Plan"
          name="plan"
          onChange={(value) => updateFilter('plan', value)}
          options={['All plans', 'Starter', 'Growth', 'Enterprise']}
          value={searchParams.get('plan') ?? defaultFilters.plan}
        />
      </FilterBar>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <ChartCard
          caption="The funnel chart reserves stable height during loading and exposes exact values in tooltips."
          description={`${data.filters.dateRange} · ${data.filters.channel} · ${data.filters.region} · ${data.filters.plan}`}
          title="Horizontal funnel"
        >
          <div className="grid gap-4">
            {data.steps.map((step) => (
              <div key={step.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="font-semibold">{step.name}</p>
                  <p className="font-mono text-sm font-semibold tabular-nums">
                    {formatCompactNumber(step.count)} · {step.conversion}%
                  </p>
                </div>
                <div className="h-5 overflow-hidden rounded-full bg-ink-950/8">
                  <div
                    className="h-full rounded-full bg-mint-400"
                    style={{ width: `${step.conversion}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          caption="Segment comparison highlights where Enterprise retains more users through activation."
          title="Segment comparison"
        >
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <BarChart
                data={data.steps.map((step, index) => ({
                  enterprise: data.segments[1]?.values[index],
                  name: step.name,
                  smb: data.segments[0]?.values[index],
                }))}
                layout="vertical"
                margin={{ left: 42, right: 12 }}
              >
                <CartesianGrid stroke="#25314A22" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={96} />
                <Tooltip />
                <Bar dataKey="smb" fill="#35D7A1" name="SMB" radius={8} />
                <Bar
                  dataKey="enterprise"
                  fill="#6EA8FF"
                  name="Enterprise"
                  radius={8}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issues and opportunities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-sm text-slate-700">
                  <th className="border-b border-ink-950/10 px-3 py-3">Step</th>
                  <th className="border-b border-ink-950/10 px-3 py-3">
                    Issue
                  </th>
                  <th className="border-b border-ink-950/10 px-3 py-3">
                    Impact
                  </th>
                  <th className="border-b border-ink-950/10 px-3 py-3">
                    Recommendation
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.opportunities.map((item) => (
                  <tr key={item.step}>
                    <td className="border-b border-ink-950/8 px-3 py-3 font-semibold">
                      {item.step}
                    </td>
                    <td className="border-b border-ink-950/8 px-3 py-3">
                      {item.issue}
                    </td>
                    <td className="border-b border-ink-950/8 px-3 py-3">
                      {item.impact}
                    </td>
                    <td className="border-b border-ink-950/8 px-3 py-3">
                      {item.recommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
