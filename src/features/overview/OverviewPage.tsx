import * as Tabs from '@radix-ui/react-tabs';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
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
import { MetricCard } from '@/components/ui/MetricCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useOverview } from '@/lib/api/hooks';
import { cx } from '@/lib/utils/cx';

export default function OverviewPage() {
  const [metric, setMetric] = useState('activation');
  const [segment, setSegment] = useState('All segments');
  const [simulateError, setSimulateError] = useState(false);
  const overview = useOverview(simulateError);

  const selectedTrend = useMemo(
    () => overview.data?.trends.find((trend) => trend.metricKey === metric),
    [metric, overview.data?.trends],
  );

  if (overview.isLoading) {
    return (
      <div className="grid gap-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            delta={0}
            isLoading
            title="Activation"
            trend="up"
            value="0"
          />
          <MetricCard
            delta={0}
            isLoading
            title="Retention"
            trend="up"
            value="0"
          />
          <MetricCard
            delta={0}
            isLoading
            title="Expansion revenue"
            trend="up"
            value="0"
          />
          <MetricCard
            delta={0}
            isLoading
            title="At-risk accounts"
            trend="down"
            value="0"
          />
        </div>
        <Skeleton variant="chart" />
      </div>
    );
  }

  if (overview.isError) {
    return (
      <ErrorState
        action={
          <Button
            onClick={() => {
              setSimulateError(false);
              void overview.refetch();
            }}
          >
            <RotateCcw aria-hidden="true" size={17} />
            Retry overview
          </Button>
        }
        description={overview.error.message}
        title="Overview failed to load"
      />
    );
  }

  const data = overview.data;

  if (!data) {
    return null;
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
            Overview dashboard
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            Growth quality for {data.workspace.name}
          </h1>
          <p className="mt-2 max-w-2xl text-slate-700">
            Inspect activation, retention, expansion, and customer risk from one
            calm product analytics view.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="grid gap-2 text-sm font-semibold">
            Segment
            <select
              className="min-h-11 rounded-control border border-ink-950/12 bg-white px-3 outline-none focus:ring-2 focus:ring-mint-400/35"
              onChange={(event) => setSegment(event.target.value)}
              value={segment}
            >
              <option>All segments</option>
              {data.segments.map((item) => (
                <option key={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <Button onClick={() => setSimulateError(true)} variant="secondary">
            Simulate error
          </Button>
        </div>
      </header>

      <section
        aria-label="Key performance indicators"
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
      >
        {data.kpis.map((kpi) => (
          <MetricCard key={kpi.title} {...kpi} />
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <ChartCard
          actions={
            <Tabs.Root onValueChange={setMetric} value={metric}>
              <Tabs.List
                className="flex flex-wrap gap-2"
                aria-label="Metric tabs"
              >
                {data.trends.map((trend) => (
                  <Tabs.Trigger
                    className="rounded-control border border-ink-950/10 px-3 py-2 text-sm font-semibold outline-none data-[state=active]:bg-ink-950 data-[state=active]:text-pearl-50 focus-visible:ring-2 focus-visible:ring-mint-400"
                    key={trend.metricKey}
                    value={trend.metricKey}
                  >
                    {trend.label}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>
            </Tabs.Root>
          }
          caption="Trend chart summarizes weekly product movement with tooltip values."
          description={`Filtered by ${segment}.`}
          title="Revenue and usage trends"
        >
          <div className="h-80">
            <ResponsiveContainer height="100%" width="100%">
              <AreaChart
                data={selectedTrend?.points ?? []}
                margin={{ left: 0, right: 12 }}
              >
                <defs>
                  <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#35D7A1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#35D7A1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#25314A22" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value: string) =>
                    new Date(value).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  }
                  tickLine={false}
                />
                <YAxis tickLine={false} />
                <Tooltip
                  formatter={(value) => [
                    String(value ?? ''),
                    selectedTrend?.label ?? 'Value',
                  ]}
                  labelFormatter={(value) =>
                    new Date(String(value)).toLocaleDateString('en-US', {
                      day: 'numeric',
                      month: 'short',
                    })
                  }
                />
                <Area
                  dataKey="value"
                  fill="url(#trendFill)"
                  stroke="#35D7A1"
                  strokeWidth={3}
                  type="monotone"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <Card>
          <CardHeader>
            <CardTitle>Priority signals</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {data.alerts.map((alert) => (
              <article
                className="rounded-control border border-ink-950/10 bg-pearl-50 p-4"
                key={alert.id}
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    aria-hidden="true"
                    className={cx(
                      alert.priority === 'High' && 'text-coral-400',
                      alert.priority === 'Medium' && 'text-blue-400',
                      alert.priority === 'Low' && 'text-mint-400',
                    )}
                    size={18}
                  />
                  <div>
                    <StatusBadge
                      status={alert.priority === 'High' ? 'At risk' : 'Watch'}
                    />
                    <h3 className="mt-2 font-semibold">{alert.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {alert.recommendation}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Retention cohort grid</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="grid gap-2"
              role="table"
              aria-label="Retention cohorts"
            >
              {data.cohorts.map((cohort) => (
                <div
                  className="grid grid-cols-[54px_repeat(6,1fr)] gap-2"
                  key={cohort.month}
                >
                  <span className="py-2 text-sm font-semibold">
                    {cohort.month}
                  </span>
                  {cohort.values.map((value, index) => (
                    <span
                      className="rounded-md px-2 py-2 text-center text-xs font-semibold text-ink-950"
                      key={`${cohort.month}-${index}`}
                      style={{
                        backgroundColor: `rgb(53 215 161 / ${Math.max(0.16, value / 100)})`,
                      }}
                    >
                      {value}%
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-700">
              Darker cells indicate stronger retained usage for each monthly
              cohort.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity feed</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {data.activity.map((item) => (
              <article
                className="border-l-2 border-blue-400 pl-4"
                key={item.id}
              >
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-slate-700">
                  {item.description}
                </p>
                <time className="mt-2 block text-xs font-semibold text-slate-700">
                  {new Date(item.occurredAt).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </time>
              </article>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
