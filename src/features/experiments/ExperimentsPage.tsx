import * as Tabs from '@radix-ui/react-tabs';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { z } from 'zod';

import { ErrorState } from '@/components/feedback/ErrorState';
import { useToasts } from '@/components/feedback/Toast';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Drawer, Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  useCreateExperiment,
  useExperiments,
  useSaveExperimentNote,
} from '@/lib/api/hooks';
import type { Experiment, ExperimentStatus } from '@/lib/types';
import { formatPercent } from '@/lib/utils/format';

const statuses: ExperimentStatus[] = [
  'Draft',
  'Running',
  'Paused',
  'Completed',
];

const experimentSchema = z
  .object({
    audience: z.string().min(2, 'Audience is required.'),
    endDate: z.string().min(1, 'End date is required.'),
    hypothesis: z.string().min(12, 'Hypothesis needs a clear product claim.'),
    metric: z.string().min(2, 'Metric is required.'),
    name: z.string().min(3, 'Experiment name is required.'),
    owner: z.string().min(2, 'Owner is required.'),
    startDate: z.string().min(1, 'Start date is required.'),
  })
  .refine((values) => values.endDate >= values.startDate, {
    message: 'End date must be after the start date.',
    path: ['endDate'],
  });

type ExperimentFormValues = z.infer<typeof experimentSchema>;

export default function ExperimentsPage() {
  const [searchParams, setSearchParams] = useSearchParams({
    status: 'Running',
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedExperiment, setSelectedExperiment] =
    useState<Experiment | null>(null);
  const experiments = useExperiments(searchParams);
  const createExperiment = useCreateExperiment();
  const notify = useToasts((state) => state.notify);
  const activeStatus = (searchParams.get('status') ??
    'Running') as ExperimentStatus;

  const groupedCounts = useMemo(() => {
    const counts = new Map<ExperimentStatus, number>();
    statuses.forEach((status) => counts.set(status, 0));
    experiments.data?.forEach((experiment) =>
      counts.set(experiment.status, (counts.get(experiment.status) ?? 0) + 1),
    );
    return counts;
  }, [experiments.data]);

  async function submitExperiment(values: ExperimentFormValues) {
    try {
      await createExperiment.mutateAsync(values);
      notify('Experiment draft created.', 'success');
      setModalOpen(false);
    } catch (error) {
      notify(
        error instanceof Error ? error.message : 'Experiment failed to save.',
        'error',
      );
    }
  }

  if (experiments.isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton variant="card" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
    );
  }

  if (experiments.isError) {
    return (
      <ErrorState
        action={
          <Button onClick={() => void experiments.refetch()}>
            <RotateCcw aria-hidden="true" size={17} />
            Retry experiments
          </Button>
        }
        description={experiments.error.message}
        title="Experiments failed to load"
      />
    );
  }

  const experimentList = experiments.data ?? [];

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
            Experiments
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            Decide with measured confidence
          </h1>
          <p className="mt-2 max-w-2xl text-slate-700">
            Manage drafts, running tests, paused work, and completed decisions
            from one experiment library.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus aria-hidden="true" size={18} />
          Create experiment
        </Button>
      </header>

      <Tabs.Root
        onValueChange={(value) => setSearchParams({ status: value })}
        value={activeStatus}
      >
        <Tabs.List
          className="flex flex-wrap gap-2"
          aria-label="Experiment status"
        >
          {statuses.map((status) => (
            <Tabs.Trigger
              className="rounded-control border border-ink-950/10 bg-white px-4 py-2 text-sm font-semibold outline-none data-[state=active]:bg-ink-950 data-[state=active]:text-pearl-50 focus-visible:ring-2 focus-visible:ring-mint-400"
              key={status}
              value={status}
            >
              {status}
              <span className="ml-2 text-xs opacity-70">
                {groupedCounts.get(status) ?? 0}
              </span>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Tabs.Root>

      {experimentList.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No experiments in this status</CardTitle>
            <CardDescription>
              Create a draft experiment or choose another status tab.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {experimentList.map((experiment) => (
            <ExperimentCard
              experiment={experiment}
              key={experiment.id}
              onOpen={() => setSelectedExperiment(experiment)}
            />
          ))}
        </section>
      )}

      <CreateExperimentModal
        isSubmitting={createExperiment.isPending}
        onOpenChange={setModalOpen}
        onSubmit={submitExperiment}
        open={modalOpen}
      />

      <ExperimentDetailsDrawer
        experiment={selectedExperiment}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedExperiment(null);
          }
        }}
      />
    </div>
  );
}

function ExperimentCard({
  experiment,
  onOpen,
}: {
  experiment: Experiment;
  onOpen: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>{experiment.name}</CardTitle>
          <StatusBadge status={experiment.status} />
        </div>
        <CardDescription>{experiment.hypothesis}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="grid grid-cols-3 gap-3 text-sm">
          <Metric label="Lift" value={formatPercent(experiment.lift)} />
          <Metric label="Confidence" value={`${experiment.confidence}%`} />
          <Metric label="Sample" value={String(experiment.sampleSize)} />
        </div>
        <p className="text-sm text-slate-700">
          Owner:{' '}
          <span className="font-semibold text-ink-950">{experiment.owner}</span>
        </p>
      </CardContent>
      <CardFooter>
        <Button onClick={onOpen} variant="secondary">
          View details
        </Button>
        <Button asChild variant="secondary">
          <Link to={`/app/reports/${experiment.relatedReportId}`}>
            <FileText aria-hidden="true" size={16} />
            Report
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control bg-pearl-50 p-3">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold tabular-nums">
        {value}
      </p>
    </div>
  );
}

function CreateExperimentModal({
  isSubmitting,
  onOpenChange,
  onSubmit,
  open,
}: {
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: ExperimentFormValues) => Promise<void>;
  open: boolean;
}) {
  const form = useForm<ExperimentFormValues>({
    defaultValues: {
      audience: 'SMB self-serve',
      endDate: '2026-07-12',
      hypothesis:
        'Showing proof points earlier in the journey will improve trial activation.',
      metric: 'Activation',
      name: '',
      owner: 'Mira Chen',
      startDate: '2026-06-12',
    },
    resolver: zodResolver(experimentSchema),
  });

  return (
    <Modal
      description="Create a validated mock experiment draft."
      onOpenChange={onOpenChange}
      open={open}
      title="Create experiment"
    >
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          void form.handleSubmit(onSubmit)(event);
        }}
      >
        <LabeledField error={form.formState.errors.name?.message} label="Name">
          <input className="field" {...form.register('name')} />
        </LabeledField>
        <LabeledField
          error={form.formState.errors.hypothesis?.message}
          label="Hypothesis"
        >
          <textarea
            className="field min-h-24"
            {...form.register('hypothesis')}
          />
        </LabeledField>
        <div className="grid gap-4 md:grid-cols-2">
          <LabeledField
            error={form.formState.errors.owner?.message}
            label="Owner"
          >
            <input className="field" {...form.register('owner')} />
          </LabeledField>
          <LabeledField
            error={form.formState.errors.metric?.message}
            label="Metric"
          >
            <input className="field" {...form.register('metric')} />
          </LabeledField>
          <LabeledField
            error={form.formState.errors.audience?.message}
            label="Audience"
          >
            <input className="field" {...form.register('audience')} />
          </LabeledField>
          <LabeledField
            error={form.formState.errors.startDate?.message}
            label="Start date"
          >
            <input
              className="field"
              type="date"
              {...form.register('startDate')}
            />
          </LabeledField>
          <LabeledField
            error={form.formState.errors.endDate?.message}
            label="End date"
          >
            <input
              className="field"
              type="date"
              {...form.register('endDate')}
            />
          </LabeledField>
        </div>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Creating...' : 'Create draft'}
        </Button>
      </form>
    </Modal>
  );
}

function ExperimentDetailsDrawer({
  experiment,
  onOpenChange,
}: {
  experiment: Experiment | null;
  onOpenChange: (open: boolean) => void;
}) {
  const [note, setNote] = useState('');
  const [optimisticNotes, setOptimisticNotes] = useState<string[]>([]);
  const notify = useToasts((state) => state.notify);
  const saveNote = useSaveExperimentNote(experiment?.id ?? '');

  async function submitNote() {
    if (!experiment || note.trim().length < 2) {
      return;
    }

    const nextNote = note.trim();
    setOptimisticNotes((notes) => [nextNote, ...notes]);
    setNote('');

    try {
      await saveNote.mutateAsync(nextNote);
      notify('Experiment note saved.', 'success');
    } catch (error) {
      setOptimisticNotes((notes) => notes.filter((item) => item !== nextNote));
      notify(
        error instanceof Error ? error.message : 'Note save failed.',
        'error',
      );
    }
  }

  return (
    <Drawer
      description={experiment?.hypothesis}
      onOpenChange={onOpenChange}
      open={Boolean(experiment)}
      title={experiment?.name ?? 'Experiment details'}
    >
      {experiment ? (
        <div className="grid gap-5">
          <StatusBadge status={experiment.status} />
          <div className="grid gap-3 sm:grid-cols-2">
            {experiment.variants.map((variant) => (
              <Metric
                key={variant.name}
                label={`${variant.name} conversion`}
                value={formatPercent(variant.conversion)}
              />
            ))}
          </div>
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>Timeline and decision</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <p>
                Started {experiment.startDate}; ends {experiment.endDate}.
              </p>
              <p>{experiment.decision}</p>
            </CardContent>
          </Card>
          <div className="grid gap-3">
            <label className="grid gap-2 text-sm font-semibold">
              Notes
              <textarea
                className="field min-h-24"
                onChange={(event) => setNote(event.target.value)}
                placeholder="Add a note. Type fail to test rollback."
                value={note}
              />
            </label>
            <Button
              disabled={saveNote.isPending}
              onClick={() => void submitNote()}
            >
              Save note
            </Button>
            {[...optimisticNotes, ...experiment.notes].map((item, index) => (
              <p
                className="rounded-control border border-ink-950/10 bg-white p-3 text-sm"
                key={`${item}-${index}`}
              >
                {item}
              </p>
            ))}
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

function LabeledField({
  children,
  error,
  label,
}: {
  children: React.ReactNode;
  error?: string;
  label: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      {children}
      {error ? (
        <span className="text-sm font-medium text-coral-400">{error}</span>
      ) : null}
    </label>
  );
}
