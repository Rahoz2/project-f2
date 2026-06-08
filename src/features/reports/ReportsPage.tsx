import { FileText, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { useToasts } from '@/components/feedback/Toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Drawer } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useReports } from '@/lib/api/hooks';
import type { ReportSection } from '@/lib/types';

const builderSections: ReportSection[] = [
  { enabled: true, id: 'summary', title: 'Summary', type: 'summary' },
  { enabled: true, id: 'metrics', title: 'Key metrics', type: 'metrics' },
  { enabled: true, id: 'chart', title: 'Chart', type: 'chart' },
  {
    enabled: false,
    id: 'segment-table',
    title: 'Segment table',
    type: 'segmentTable',
  },
  {
    enabled: true,
    id: 'actions',
    title: 'Recommended actions',
    type: 'actions',
  },
];

export default function ReportsPage() {
  const [selectedTag, setSelectedTag] = useState('All');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [sections, setSections] = useState(builderSections);
  const reports = useReports();
  const notify = useToasts((state) => state.notify);

  const filteredReports = useMemo(() => {
    const list = reports.data?.reports ?? [];
    if (selectedTag === 'All') {
      return list;
    }
    return list.filter((report) => report.tags.includes(selectedTag));
  }, [reports.data?.reports, selectedTag]);

  if (reports.isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton variant="card" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (reports.isError) {
    return (
      <ErrorState
        action={
          <Button onClick={() => void reports.refetch()}>
            <RotateCcw aria-hidden="true" size={17} />
            Retry reports
          </Button>
        }
        description={reports.error.message}
        title="Reports failed to load"
      />
    );
  }

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
            Reports
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Saved growth readouts</h1>
          <p className="mt-2 max-w-2xl text-slate-700">
            Browse reusable report views, inspect ownership, and compose a mock
            report from enabled sections.
          </p>
        </div>
        <Button onClick={() => setBuilderOpen(true)}>
          <Plus aria-hidden="true" size={18} />
          Build report
        </Button>
      </header>

      <section className="flex flex-wrap gap-2" aria-label="Report tags">
        {['All', ...(reports.data?.tags ?? [])].map((tag) => (
          <Button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            variant={selectedTag === tag ? 'primary' : 'secondary'}
          >
            {tag}
          </Button>
        ))}
      </section>

      {filteredReports.length === 0 ? (
        <EmptyState
          description="No saved report has this tag yet."
          icon={<FileText aria-hidden="true" size={24} />}
          title="No reports found"
        />
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report) => (
            <Card key={report.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle>{report.title}</CardTitle>
                  <StatusBadge status={report.status} />
                </div>
                <CardDescription>
                  Owner: {report.owner} · Updated{' '}
                  {new Date(report.updatedAt).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {report.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild>
                  <Link to={`/app/reports/${report.id}`}>Open report</Link>
                </Button>
                <Button
                  onClick={() =>
                    notify('Report quick action saved.', 'success')
                  }
                  variant="secondary"
                >
                  Save view
                </Button>
              </CardFooter>
            </Card>
          ))}
        </section>
      )}

      <Drawer
        description="Toggle sections and save a mock report layout."
        onOpenChange={setBuilderOpen}
        open={builderOpen}
        title="Report builder"
      >
        <div className="grid gap-4">
          {sections.map((section) => (
            <label
              className="flex items-center justify-between gap-3 rounded-control border border-ink-950/10 bg-white p-3 text-sm font-semibold"
              key={section.id}
            >
              {section.title}
              <input
                checked={section.enabled}
                onChange={() =>
                  setSections((current) =>
                    current.map((item) =>
                      item.id === section.id
                        ? { ...item, enabled: !item.enabled }
                        : item,
                    ),
                  )
                }
                type="checkbox"
              />
            </label>
          ))}
          <Button
            onClick={() => {
              notify('Mock report saved.', 'success');
              setBuilderOpen(false);
            }}
          >
            Save mock report
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
