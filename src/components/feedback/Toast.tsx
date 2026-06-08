import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { create } from 'zustand';

import { Button } from '@/components/ui/Button';
import { cx } from '@/lib/utils/cx';

type ToastTone = 'success' | 'error' | 'info';

type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
};

type ToastState = {
  items: ToastItem[];
  dismiss: (id: string) => void;
  notify: (message: string, tone?: ToastTone) => void;
};

export const useToasts = create<ToastState>((set) => ({
  dismiss: (id) =>
    set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  items: [],
  notify: (message, tone = 'info') => {
    const id = crypto.randomUUID();
    set((state) => ({ items: [...state.items, { id, message, tone }] }));
    window.setTimeout(() => {
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
    }, 4200);
  },
}));

export function ToastViewport() {
  const { dismiss, items } = useToasts();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[80] grid w-[min(92vw,360px)] gap-3"
    >
      {items.map((item) => (
        <div
          className={cx(
            'flex items-start gap-3 rounded-control border bg-white p-4 shadow-soft',
            item.tone === 'success' && 'border-mint-400/35',
            item.tone === 'error' && 'border-coral-400/35',
            item.tone === 'info' && 'border-blue-400/35',
          )}
          key={item.id}
        >
          {item.tone === 'success' ? (
            <CheckCircle2
              aria-hidden="true"
              className="text-mint-400"
              size={20}
            />
          ) : null}
          {item.tone === 'error' ? (
            <XCircle aria-hidden="true" className="text-coral-400" size={20} />
          ) : null}
          {item.tone === 'info' ? (
            <Info aria-hidden="true" className="text-blue-400" size={20} />
          ) : null}
          <p className="min-w-0 flex-1 text-sm font-medium text-ink-950">
            {item.message}
          </p>
          <Button
            aria-label="Dismiss notification"
            onClick={() => dismiss(item.id)}
            size="icon"
            variant="secondary"
          >
            <span aria-hidden="true">x</span>
          </Button>
        </div>
      ))}
    </div>
  );
}
