import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

const loginSchema = z.object({
  email: z.string().email('Use a valid work email.'),
  workspace: z.string().min(2, 'Workspace name is required.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm<LoginFormValues>({
    defaultValues: {
      email: 'mira@auroralabs.example',
      workspace:
        window.localStorage.getItem('northstar-workspace') ?? 'Aurora Labs',
    },
    resolver: zodResolver(loginSchema),
  });

  function onSubmit(values: LoginFormValues) {
    window.localStorage.setItem('northstar-session', 'demo');
    window.localStorage.setItem('northstar-workspace', values.workspace);
    const state = location.state as { from?: string } | null;
    void navigate(state?.from ?? '/app/overview', { replace: true });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink-950 p-5 text-pearl-50">
      <Card className="w-full max-w-md bg-pearl-50 text-ink-950">
        <CardHeader>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
            Mock sign-in
          </p>
          <CardTitle>Launch Northstar OS</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              void form.handleSubmit(onSubmit)(event);
            }}
          >
            <Input
              error={form.formState.errors.email?.message}
              label="Work email"
              type="email"
              {...form.register('email')}
            />
            <Input
              description="Remembered locally for the demo workspace switcher."
              error={form.formState.errors.workspace?.message}
              label="Workspace"
              {...form.register('workspace')}
            />
            <Button className="w-full" size="lg" type="submit">
              Sign in to demo
              <ArrowRight aria-hidden="true" size={18} />
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
