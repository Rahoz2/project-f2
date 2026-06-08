import { Compass } from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-pearl-50 p-6">
      <EmptyState
        action={
          <Button asChild>
            <a href="/app/overview">Back to dashboard</a>
          </Button>
        }
        description="That route is not part of the Northstar OS demo workspace."
        icon={<Compass aria-hidden="true" size={24} />}
        title="Page not found"
      />
    </main>
  );
}
