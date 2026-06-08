import { useRouteError } from 'react-router-dom';

import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/Button';

export function RouteErrorBoundary() {
  const error = useRouteError();
  const message =
    error instanceof Error ? error.message : 'The route could not render.';

  return (
    <main className="grid min-h-screen place-items-center bg-pearl-50 p-6">
      <ErrorState
        action={
          <Button asChild>
            <a href="/app/overview">Back to dashboard</a>
          </Button>
        }
        description={message}
        title="Something went wrong"
      />
    </main>
  );
}
