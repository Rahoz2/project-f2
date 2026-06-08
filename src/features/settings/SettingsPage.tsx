import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Plug, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useToasts } from '@/components/feedback/Toast';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { user, workspace } from '@/lib/mock/data';
import { useAppStore } from '@/lib/state/useAppStore';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  role: z.string().min(2, 'Role is required.'),
  timezone: z.string().min(2, 'Timezone is required.'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const notify = useToasts((state) => state.notify);
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const form = useForm<ProfileFormValues>({
    defaultValues: {
      name: user.name,
      role: user.role,
      timezone: user.timezone,
    },
    resolver: zodResolver(profileSchema),
  });

  function onSubmit(values: ProfileFormValues) {
    notify(`${values.name}'s profile settings saved.`, 'success');
  }

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
          Settings
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Workspace preferences</h1>
        <p className="mt-2 max-w-2xl text-slate-700">
          Manage profile details, local theme preference, notification choices,
          and mock integrations.
        </p>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Editable demo fields with typed validation and clear errors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              onSubmit={(event) => {
                void form.handleSubmit(onSubmit)(event);
              }}
            >
              <Input
                error={form.formState.errors.name?.message}
                label="Name"
                {...form.register('name')}
              />
              <Input
                error={form.formState.errors.role?.message}
                label="Role"
                {...form.register('role')}
              />
              <Input
                error={form.formState.errors.timezone?.message}
                label="Timezone"
                {...form.register('timezone')}
              />
              <Button className="w-fit" type="submit">
                <Save aria-hidden="true" size={17} />
                Save profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>
              Brand token preview and protected demo actions.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="rounded-control border border-ink-950/10 bg-pearl-50 p-4">
              <p className="text-sm font-semibold text-slate-700">Workspace</p>
              <p className="mt-1 text-xl font-semibold">{workspace.name}</p>
              <p className="mt-1 text-sm text-slate-700">
                {workspace.membersCount} members · {workspace.plan} plan
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold">Brand color</p>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className="size-10 rounded-control border border-ink-950/10"
                  style={{ backgroundColor: workspace.brandColor }}
                />
                <code className="rounded-md bg-white px-2 py-1 text-sm">
                  {workspace.brandColor}
                </code>
              </div>
            </div>
            <div className="rounded-control border border-coral-400/30 bg-coral-400/10 p-4">
              <p className="font-semibold">Danger zone</p>
              <p className="mt-1 text-sm text-slate-700">
                Workspace deletion is disabled because this is a portfolio demo.
              </p>
              <Button className="mt-3" disabled variant="danger">
                Delete workspace
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Theme preference</CardTitle>
            <CardDescription>Persisted locally with Zustand.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(['system', 'light', 'dark'] as const).map((option) => (
              <Button
                key={option}
                onClick={() => setTheme(option)}
                variant={theme === option ? 'primary' : 'secondary'}
              >
                {option}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Mock preferences for product alerts.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[
              'Experiment decisions',
              'Customer risk movement',
              'Report exports',
            ].map((label) => (
              <label
                className="flex items-center justify-between rounded-control border border-ink-950/10 bg-pearl-50 p-3 text-sm font-semibold"
                key={label}
              >
                {label}
                <input defaultChecked type="checkbox" />
              </label>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Integrations</CardTitle>
          <CardDescription>
            Connected and disconnected mock systems.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {[
            ['Warehouse sync', 'Connected'],
            ['Billing events', 'Connected'],
            ['Support inbox', 'Disconnected'],
          ].map(([name, status]) => (
            <div
              className="rounded-control border border-ink-950/10 bg-pearl-50 p-4"
              key={name}
            >
              <Plug aria-hidden="true" size={20} />
              <p className="mt-3 font-semibold">{name}</p>
              <div className="mt-2 flex items-center gap-2">
                {status === 'Connected' ? (
                  <CheckCircle2
                    aria-hidden="true"
                    className="text-mint-400"
                    size={16}
                  />
                ) : null}
                <StatusBadge
                  status={status === 'Connected' ? 'Healthy' : 'Watch'}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
