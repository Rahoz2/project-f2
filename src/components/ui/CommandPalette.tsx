import * as Dialog from '@radix-ui/react-dialog';
import {
  FileText,
  FlaskConical,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { customers, reports } from '@/lib/mock/data';
import { useAppStore } from '@/lib/state/useAppStore';

const pageActions = [
  {
    href: '/app/overview',
    icon: <Search aria-hidden="true" size={18} />,
    label: 'Overview',
  },
  {
    href: '/app/funnels',
    icon: <Search aria-hidden="true" size={18} />,
    label: 'Funnel analytics',
  },
  {
    href: '/app/experiments',
    icon: <FlaskConical aria-hidden="true" size={18} />,
    label: 'Experiments',
  },
  {
    href: '/app/customers',
    icon: <Users aria-hidden="true" size={18} />,
    label: 'Customers',
  },
  {
    href: '/app/reports',
    icon: <FileText aria-hidden="true" size={18} />,
    label: 'Reports',
  },
  {
    href: '/app/settings',
    icon: <Settings aria-hidden="true" size={18} />,
    label: 'Settings',
  },
];

export function CommandPalette() {
  const navigate = useNavigate();
  const open = useAppStore((state) => state.commandOpen);
  const setOpen = useAppStore((state) => state.setCommandOpen);
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const search = query.toLowerCase();
    const pages = pageActions.filter((item) =>
      item.label.toLowerCase().includes(search),
    );
    const customerResults = customers
      .filter((customer) => customer.company.toLowerCase().includes(search))
      .slice(0, 4)
      .map((customer) => ({
        href: `/app/customers/${customer.id}`,
        icon: <Users aria-hidden="true" size={18} />,
        label: customer.company,
      }));
    const reportResults = reports
      .filter((report) => report.title.toLowerCase().includes(search))
      .slice(0, 4)
      .map((report) => ({
        href: `/app/reports/${report.id}`,
        icon: <FileText aria-hidden="true" size={18} />,
        label: report.title,
      }));

    return [...pages, ...customerResults, ...reportResults].slice(0, 9);
  }, [query]);

  function runAction(href: string) {
    void navigate(href);
    setOpen(false);
    setQuery('');
  }

  return (
    <Dialog.Root onOpenChange={setOpen} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-950/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[14vh] z-50 w-[min(92vw,720px)] -translate-x-1/2 rounded-card border border-ink-950/10 bg-pearl-50 p-4 shadow-soft outline-none">
          <div className="flex items-center gap-3 border-b border-ink-950/10 pb-3">
            <Search aria-hidden="true" className="text-slate-700" size={20} />
            <Dialog.Title className="sr-only">Command palette</Dialog.Title>
            <input
              aria-label="Search pages, customers, reports, and actions"
              className="min-h-11 flex-1 bg-transparent text-lg outline-none placeholder:text-slate-700/60"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search pages, customers, reports, and actions"
              value={query}
            />
            <Dialog.Close asChild>
              <Button
                aria-label="Close command palette"
                size="icon"
                variant="secondary"
              >
                <X aria-hidden="true" size={18} />
              </Button>
            </Dialog.Close>
          </div>
          <div className="mt-3 grid gap-2" role="listbox">
            {results.map((result) => (
              <button
                className="flex items-center gap-3 rounded-control px-3 py-3 text-left text-sm font-semibold outline-none transition hover:bg-white focus-visible:ring-2 focus-visible:ring-mint-400"
                key={result.href}
                onClick={() => runAction(result.href)}
                type="button"
              >
                {result.icon}
                {result.label}
              </button>
            ))}
            {results.length === 0 ? (
              <p className="rounded-control bg-white p-4 text-sm text-slate-700">
                No matching command found.
              </p>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
