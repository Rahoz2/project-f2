import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { z } from 'zod';

import { ErrorState } from '@/components/feedback/ErrorState';
import { useToasts } from '@/components/feedback/Toast';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useCustomerProfile, useSaveCustomerNote } from '@/lib/api/hooks';
import type { CustomerEvent } from '@/lib/types';
import { cx } from '@/lib/utils/cx';
import { formatCurrency, healthScoreLabel } from '@/lib/utils/format';

const noteSchema = z.object({
  note: z.string().min(3, 'Add a useful note before saving.'),
});

type NoteFormValues = z.infer<typeof noteSchema>;

export default function CustomerProfilePage() {
  const { customerId } = useParams();
  const [simulateError, setSimulateError] = useState(false);
  const [optimisticNotes, setOptimisticNotes] = useState<CustomerEvent[]>([]);
  const profile = useCustomerProfile(customerId, simulateError);
  const saveNote = useSaveCustomerNote(customerId ?? '');
  const notify = useToasts((state) => state.notify);
  const form = useForm<NoteFormValues>({
    defaultValues: { note: '' },
    resolver: zodResolver(noteSchema),
  });

  async function onSubmit(values: NoteFormValues) {
    if (!profile.data) {
      return;
    }

    const optimistic: CustomerEvent = {
      actor: 'Mira Karim',
      customerId: profile.data.customer.id,
      description: values.note,
      id: `optimistic-${Date.now()}`,
      occurredAt: new Date().toISOString(),
      title: 'Customer note added',
      type: 'note',
    };
    setOptimisticNotes((notes) => [optimistic, ...notes]);
    form.reset({ note: '' });

    try {
      await saveNote.mutateAsync(values.note);
      notify('Customer note saved.', 'success');
    } catch (error) {
      setOptimisticNotes((notes) =>
        notes.filter((note) => note.id !== optimistic.id),
      );
      notify(
        error instanceof Error ? error.message : 'Note save failed.',
        'error',
      );
    }
  }

  if (profile.isLoading) {
    return (
      <div className="grid gap-5">
        <Skeleton variant="card" />
        <Skeleton variant="chart" />
      </div>
    );
  }

  if (profile.isError) {
    return (
      <ErrorState
        action={
          <Button
            onClick={() => {
              setSimulateError(false);
              void profile.refetch();
            }}
          >
            <RotateCcw aria-hidden="true" size={17} />
            Retry profile
          </Button>
        }
        description={profile.error.message}
        title="Customer profile failed to load"
      />
    );
  }

  const data = profile.data;

  if (!data) {
    return null;
  }

  return (
    <div className="grid gap-6">
      <Button asChild className="w-fit" variant="secondary">
        <Link to="/app/customers">
          <ArrowLeft aria-hidden="true" size={17} />
          Back to customers
        </Link>
      </Button>

      <header className="rounded-card border border-ink-950/10 bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="flex size-14 items-center justify-center rounded-card bg-ink-950 text-lg font-semibold text-pearl-50">
              {data.customer.company
                .split(' ')
                .slice(0, 2)
                .map((word) => word[0])
                .join('')}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                {data.customer.plan} · {data.customer.owner ?? 'Unassigned'}
              </p>
              <h1 className="mt-1 text-3xl font-semibold">
                {data.customer.company}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge
                  status={healthScoreLabel(data.customer.healthScore)}
                />
                <StatusBadge status={data.customer.riskLevel} />
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setSimulateError(true)} variant="secondary">
              Simulate error
            </Button>
            <Button>Schedule review</Button>
          </div>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-5">
        {data.metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader>
              <p className="text-sm font-semibold text-slate-700">
                {metric.label}
              </p>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-semibold tabular-nums">
                {metric.value}
              </p>
              {metric.label === 'MRR' ? (
                <p className="mt-1 text-sm text-slate-700">
                  {formatCurrency(data.customer.mrr)} recurring revenue
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {[...optimisticNotes, ...data.timeline].map((event) => (
              <article
                className={cx(
                  'border-l-2 pl-4',
                  event.type === 'support_ticket'
                    ? 'border-coral-400'
                    : event.type === 'experiment_exposure'
                      ? 'border-blue-400'
                      : 'border-mint-400',
                )}
                key={event.id}
              >
                <p className="font-semibold">{event.title}</p>
                <p className="mt-1 text-sm leading-6 text-slate-700">
                  {event.description}
                </p>
                <p className="mt-2 text-xs font-semibold text-slate-700">
                  {event.actor} ·{' '}
                  {new Date(event.occurredAt).toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
              </article>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  void form.handleSubmit(onSubmit)(event);
                }}
              >
                <label className="grid gap-2 text-sm font-semibold">
                  Add note
                  <textarea
                    className="field min-h-28"
                    placeholder="Type fail to test rollback."
                    {...form.register('note')}
                  />
                </label>
                {form.formState.errors.note ? (
                  <p className="text-sm font-medium text-coral-400">
                    {form.formState.errors.note.message}
                  </p>
                ) : null}
                <Button disabled={saveNote.isPending} type="submit">
                  <Save aria-hidden="true" size={17} />
                  Save note
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Health breakdown</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {data.healthBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-semibold">{item.label}</p>
                    <p className="font-mono font-semibold">{item.score}</p>
                  </div>
                  <div className="h-2 rounded-full bg-ink-950/8">
                    <div
                      className="h-full rounded-full bg-mint-400"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-slate-700">{item.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
