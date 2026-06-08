import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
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
import { useToasts } from '@/components/feedback/Toast';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ChartCard } from '@/components/ui/ChartCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useReportDetail } from '@/lib/api/hooks';
import { formatCurrency } from '@/lib/utils/format';

export default function ReportDetailPage() {
  const { reportId } = useParams();
  const report = useReportDetail(reportId);
  const notify = useToasts((state) => state.notify);

  if (report.isLoading) {
    return (
      <div className="grid gap-5">
        <Skeleton variant="card" />
        <Skeleton variant="chart" />
      </div>
    );
  }

  if (report.isError) {
    return (
      <ErrorState
        action={
          <Button onClick={() => void report.refetch()}>
            <RotateCcw aria-hidden="true" size={17} />
            Retry report
          </Button>
        }
        description={report.error.message}
        title="Report failed to load"
      />
    );
  }

  const data = report.data;

  if (!data) {
    return null;
  }

  const detail = data;

  function exportJson() {
    downloadFile(
      `${detail.report.id}.json`,
      JSON.stringify(detail, null, 2),
      'application/json',
    );
    notify('JSON export generated.', 'success');
  }

  function exportCsv() {
    const rows = [
      ['Segment', 'Activation', 'Retention', 'Revenue'],
      ...detail.segmentRows.map((row) => [
        row.segment,
        String(row.activation),
        String(row.retention),
        String(row.revenue),
      ]),
    ];
    downloadFile(
      `${detail.report.id}.csv`,
      rows.map((row) => row.join(',')).join('\n'),
      'text/csv',
    );
    notify('CSV export generated.', 'success');
  }

  return (
    <div className="grid gap-6">
      <Button asChild className="w-fit" variant="secondary">
        <Link to="/app/reports">
          <ArrowLeft aria-hidden="true" size={17} />
          Back to reports
        </Link>
      </Button>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-ink-950/10 bg-white p-6 shadow-soft">
        <div>
          <StatusBadge status={data.report.status} />
          <h1 className="mt-3 text-3xl font-semibold">{data.report.title}</h1>
          <p className="mt-2 max-w-3xl text-slate-700">{data.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={exportJson} variant="secondary">
            <Download aria-hidden="true" size={17} />
            JSON
          </Button>
          <Button onClick={exportCsv} variant="secondary">
            <Download aria-hidden="true" size={17} />
            CSV
          </Button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {data.metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <p className="text-sm font-semibold text-slate-700">
                {metric.label}
              </p>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-3xl font-semibold tabular-nums">
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {metric.delta > 0 ? '+' : ''}
                {metric.delta}% vs prior period
              </p>
            </CardContent>
          </Card>
        ))}
      </section>

      <ChartCard
        caption="Activation trend from the report period with tooltip values."
        title="Report chart"
      >
        <div className="h-80">
          <ResponsiveContainer height="100%" width="100%">
            <AreaChart data={data.chart.points}>
              <CartesianGrid stroke="#25314A22" vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={(value: string) =>
                  new Date(value).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                  })
                }
              />
              <YAxis />
              <Tooltip />
              <Area
                dataKey="value"
                fill="#6EA8FF33"
                stroke="#6EA8FF"
                strokeWidth={3}
                type="monotone"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Segment table</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="text-sm text-slate-700">
                    <th className="border-b border-ink-950/10 px-3 py-3">
                      Segment
                    </th>
                    <th className="border-b border-ink-950/10 px-3 py-3">
                      Activation
                    </th>
                    <th className="border-b border-ink-950/10 px-3 py-3">
                      Retention
                    </th>
                    <th className="border-b border-ink-950/10 px-3 py-3">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.segmentRows.map((row) => (
                    <tr key={row.segment}>
                      <td className="border-b border-ink-950/8 px-3 py-3 font-semibold">
                        {row.segment}
                      </td>
                      <td className="border-b border-ink-950/8 px-3 py-3">
                        {row.activation}%
                      </td>
                      <td className="border-b border-ink-950/8 px-3 py-3">
                        {row.retention}%
                      </td>
                      <td className="border-b border-ink-950/8 px-3 py-3">
                        {formatCurrency(row.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended next actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {data.actions.map((action) => (
              <p
                className="rounded-control border border-ink-950/10 bg-pearl-50 p-3 text-sm leading-6"
                key={action}
              >
                {action}
              </p>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
