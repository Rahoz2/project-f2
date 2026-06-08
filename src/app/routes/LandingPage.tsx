import {
  ArrowRight,
  BarChart3,
  FlaskConical,
  HeartPulse,
  LineChart,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { cx } from '@/lib/utils/cx';

const metricSeries = {
  Activation: [34, 42, 48, 51, 57, 61, 67, 72],
  Retention: [62, 64, 63, 68, 71, 73, 74, 76],
  Expansion: [18, 22, 25, 29, 34, 37, 41, 46],
};

const featureCards = [
  {
    title: 'Metrics',
    description:
      'Inspect activation, retention, expansion, and account risk from one calm executive view.',
    icon: <BarChart3 aria-hidden="true" size={22} />,
  },
  {
    title: 'Experiments',
    description:
      'Track running tests, confidence, lift, owners, and next decisions without losing context.',
    icon: <FlaskConical aria-hidden="true" size={22} />,
  },
  {
    title: 'Customer Health',
    description:
      'Compare segments, spot renewal risk, and read the event trail behind every score.',
    icon: <HeartPulse aria-hidden="true" size={22} />,
  },
];

type MetricKey = keyof typeof metricSeries;

export function LandingPage() {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('Activation');
  const values = metricSeries[selectedMetric];
  const maxValue = useMemo(() => Math.max(...values), [values]);

  return (
    <main className="min-h-screen overflow-hidden bg-pearl-50 text-ink-950">
      <section className="border-b border-ink-950/10 bg-ink-950 text-pearl-50">
        <div className="mx-auto grid min-h-[92vh] w-full max-w-7xl items-center gap-10 px-5 py-8 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-10">
          <div className="max-w-2xl">
            <Badge tone="blue">Product analytics workspace</Badge>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.03] tracking-normal md:text-6xl">
              Understand the signals behind every growth decision.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-pearl-100/82">
              Northstar OS helps product teams inspect growth, compare segments,
              monitor customer health, and manage A/B experiments from one
              polished front-end workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="/auth/login">
                  Open live demo
                  <ArrowRight aria-hidden="true" size={18} />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#architecture">View architecture</a>
              </Button>
            </div>
          </div>

          <section
            aria-labelledby="preview-title"
            className="rounded-card border border-pearl-50/14 bg-pearl-50 p-4 text-ink-950 shadow-soft"
            id="demo-preview"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink-950/10 pb-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">
                  Northstar dashboard
                </p>
                <h2 className="mt-1 text-2xl font-semibold" id="preview-title">
                  Growth command center
                </h2>
              </div>
              <Badge tone="mint">97.8% mock uptime</Badge>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {(['Activation', 'Retention', 'Expansion'] as MetricKey[]).map(
                (metric) => (
                  <button
                    className={cx(
                      'rounded-control border px-4 py-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-mint-400 focus-visible:ring-offset-2',
                      selectedMetric === metric
                        ? 'border-ink-950 bg-ink-950 text-pearl-50'
                        : 'border-ink-950/10 bg-white hover:border-ink-950/30',
                    )}
                    key={metric}
                    onClick={() => setSelectedMetric(metric)}
                    type="button"
                  >
                    <span className="block text-sm font-medium">{metric}</span>
                    <span className="mt-2 block font-mono text-2xl font-semibold tabular-nums">
                      {metricSeries[metric].at(-1)}%
                    </span>
                  </button>
                ),
              )}
            </div>

            <div className="mt-5 rounded-card border border-ink-950/10 bg-white p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Selected trend
                  </p>
                  <p className="text-xl font-semibold">{selectedMetric}</p>
                </div>
                <LineChart aria-hidden="true" className="text-blue-400" />
              </div>
              <div
                aria-label={`${selectedMetric} trend preview`}
                className="mt-6 flex h-36 items-end gap-3"
                role="img"
              >
                {values.map((value, index) => (
                  <div
                    className="flex flex-1 flex-col items-center gap-2"
                    key={`${selectedMetric}-${value}-${index}`}
                  >
                    <div
                      className="w-full rounded-t-lg bg-blue-400 transition-all duration-300"
                      style={{ height: `${(value / maxValue) * 100}%` }}
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      W{index + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-5 py-5 md:grid-cols-3 md:px-8">
        {[
          ['42', 'experiments'],
          ['18', 'segments'],
          ['97.8%', 'mock uptime'],
        ].map(([value, label]) => (
          <div
            className="rounded-card border border-ink-950/10 bg-white p-5 shadow-soft"
            key={label}
          >
            <p className="font-mono text-3xl font-semibold tabular-nums">
              {value}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-700">{label}</p>
          </div>
        ))}
      </section>

      <section
        aria-labelledby="features-title"
        className="mx-auto max-w-7xl px-5 py-12 md:px-8"
        id="architecture"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
            Phase 1 foundation
          </p>
          <h2 className="mt-3 text-3xl font-semibold" id="features-title">
            Built from tokens and reusable product primitives.
          </h2>
        </div>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {featureCards.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <div className="mb-4 flex size-11 items-center justify-center rounded-control bg-mint-400/18 text-ink-950">
                  {feature.icon}
                </div>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
