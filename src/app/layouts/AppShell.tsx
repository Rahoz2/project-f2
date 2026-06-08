import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  BarChart3,
  Bell,
  CalendarDays,
  FileText,
  FlaskConical,
  LogOut,
  Menu,
  PanelLeft,
  Search,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { CommandPalette } from '@/components/ui/CommandPalette';
import { Button } from '@/components/ui/Button';
import { workspace } from '@/lib/mock/data';
import { useAppStore } from '@/lib/state/useAppStore';
import { cx } from '@/lib/utils/cx';

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const navigationGroups = [
  {
    items: [
      {
        href: '/app/overview',
        icon: <BarChart3 aria-hidden="true" size={18} />,
        label: 'Overview',
      },
      {
        href: '/app/funnels',
        icon: <BarChart3 aria-hidden="true" size={18} />,
        label: 'Funnels',
      },
      {
        href: '/app/experiments',
        icon: <FlaskConical aria-hidden="true" size={18} />,
        label: 'Experiments',
      },
    ],
    label: 'Analyze',
  },
  {
    items: [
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
    ],
    label: 'Operate',
  },
  {
    items: [
      {
        href: '/app/settings',
        icon: <Settings aria-hidden="true" size={18} />,
        label: 'Settings',
      },
    ],
    label: 'Admin',
  },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const commandOpen = useAppStore((state) => state.commandOpen);
  const setCommandOpen = useAppStore((state) => state.setCommandOpen);
  const sidebarCollapsed = useAppStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAppStore((state) => state.toggleSidebar);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(!commandOpen);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, setCommandOpen]);

  function signOut() {
    window.localStorage.removeItem('northstar-session');
    void navigate('/auth/login', { replace: true });
  }

  return (
    <Tooltip.Provider>
      <div className="min-h-screen bg-pearl-50 text-ink-950">
        <a
          className="sr-only rounded-control bg-mint-400 px-4 py-2 font-semibold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
          href="#main-content"
        >
          Skip to content
        </a>
        <div className="flex min-h-screen">
          <aside
            className={cx(
              'hidden shrink-0 border-r border-pearl-50/10 bg-ink-950 text-pearl-50 transition-all lg:block',
              sidebarCollapsed ? 'w-24' : 'w-72',
            )}
          >
            <ShellNavigation
              collapsed={sidebarCollapsed}
              onToggleCollapsed={toggleSidebar}
            />
          </aside>

          <Dialog.Root onOpenChange={setMobileOpen} open={mobileOpen}>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-950/50 lg:hidden" />
              <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[min(86vw,320px)] bg-ink-950 text-pearl-50 shadow-soft lg:hidden">
                <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
                <ShellNavigation
                  collapsed={false}
                  onNavigate={() => setMobileOpen(false)}
                  onToggleCollapsed={() => setMobileOpen(false)}
                />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-ink-950/10 bg-pearl-50/92 px-4 py-3 backdrop-blur md:px-6">
              <div className="flex items-center gap-3">
                <Button
                  aria-label="Open navigation menu"
                  className="lg:hidden"
                  onClick={() => setMobileOpen(true)}
                  size="icon"
                  variant="secondary"
                >
                  <Menu aria-hidden="true" size={18} />
                </Button>
                <button
                  className="hidden min-w-0 flex-1 items-center gap-3 rounded-control border border-ink-950/10 bg-white/70 px-3 py-2 text-left text-sm text-slate-700 outline-none transition hover:border-ink-950/24 focus-visible:ring-2 focus-visible:ring-mint-400 md:flex"
                  onClick={() => setCommandOpen(true)}
                  type="button"
                >
                  <Search aria-hidden="true" size={17} />
                  <span>Search pages, customers, reports, and actions</span>
                  <kbd className="ml-auto rounded-md border border-ink-950/10 px-1.5 py-0.5 text-xs font-semibold">
                    Ctrl K
                  </kbd>
                </button>
                <Button variant="secondary">
                  <CalendarDays aria-hidden="true" size={17} />
                  Last 30 days
                </Button>
                <NotificationMenu />
                <UserMenu onSignOut={signOut} />
              </div>
            </header>

            <main
              className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 lg:py-8"
              id="main-content"
            >
              <Outlet />
            </main>
          </div>
        </div>
        <CommandPalette />
      </div>
    </Tooltip.Provider>
  );
}

function ShellNavigation({
  collapsed,
  onNavigate,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onToggleCollapsed: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-6 p-5">
      <div className="flex items-center justify-between gap-3">
        <NavLink
          className="rounded-control text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-mint-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
          to="/app/overview"
        >
          {collapsed ? 'NS' : 'Northstar OS'}
        </NavLink>
        <Button
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapsed}
          size="icon"
          variant="ghost"
        >
          {collapsed ? (
            <X aria-hidden="true" size={18} />
          ) : (
            <PanelLeft aria-hidden="true" size={18} />
          )}
        </Button>
      </div>

      <WorkspaceMenu collapsed={collapsed} />

      <nav aria-label="Primary navigation" className="grid gap-5">
        {navigationGroups.map((group) => (
          <div className="grid gap-2" key={group.label}>
            {!collapsed ? (
              <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-pearl-100/60">
                {group.label}
              </p>
            ) : null}
            {group.items.map((item) => (
              <NavigationItem
                collapsed={collapsed}
                item={item}
                key={item.href}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}

function NavigationItem({
  collapsed,
  item,
  onNavigate,
}: {
  collapsed: boolean;
  item: NavItem;
  onNavigate?: () => void;
}) {
  const link = (
    <NavLink
      className={({ isActive }) =>
        cx(
          'flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium text-pearl-100 outline-none transition-colors hover:bg-pearl-50/10 focus-visible:ring-2 focus-visible:ring-mint-400',
          isActive && 'bg-pearl-50 text-ink-950',
          collapsed && 'justify-center',
        )
      }
      onClick={onNavigate}
      to={item.href}
    >
      {item.icon}
      {!collapsed ? item.label : null}
    </NavLink>
  );

  if (!collapsed) {
    return link;
  }

  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{link}</Tooltip.Trigger>
      <Tooltip.Content
        className="rounded-control bg-ink-950 px-2 py-1 text-sm text-pearl-50"
        side="right"
      >
        {item.label}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

function WorkspaceMenu({ collapsed }: { collapsed: boolean }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="rounded-card border border-pearl-50/10 bg-pearl-50/8 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-mint-400">
          <p className="text-sm font-semibold">
            {collapsed ? 'AL' : workspace.name}
          </p>
          {!collapsed ? (
            <p className="mt-1 text-xs text-pearl-100/70">
              {workspace.plan} plan · {workspace.membersCount} members
            </p>
          ) : null}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content className="z-50 rounded-control border border-ink-950/10 bg-white p-2 shadow-soft">
        <DropdownMenu.Item className="rounded-md px-3 py-2 text-sm outline-none focus:bg-pearl-100">
          Aurora Labs
        </DropdownMenu.Item>
        <DropdownMenu.Item
          className="rounded-md px-3 py-2 text-sm text-slate-700 outline-none focus:bg-pearl-100"
          disabled
        >
          Sandbox workspace unavailable in demo
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

function NotificationMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button aria-label="View notifications" size="icon" variant="secondary">
          <Bell aria-hidden="true" size={18} />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        align="end"
        className="z-50 w-80 rounded-card border border-ink-950/10 bg-white p-3 shadow-soft"
      >
        <p className="px-2 text-sm font-semibold">Notifications</p>
        {[
          'Experiment confidence crossed 90%',
          'Three renewals need owners',
          'Weekly report export completed',
        ].map((item) => (
          <DropdownMenu.Item
            className="mt-2 rounded-control px-3 py-2 text-sm outline-none focus:bg-pearl-100"
            key={item}
          >
            {item}
          </DropdownMenu.Item>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

function UserMenu({ onSignOut }: { onSignOut: () => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="Open user menu"
          className="flex size-10 items-center justify-center rounded-full bg-ink-950 text-sm font-semibold text-pearl-50 outline-none focus-visible:ring-2 focus-visible:ring-mint-400 focus-visible:ring-offset-2"
          type="button"
        >
          MK
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content
        align="end"
        className="z-50 w-56 rounded-card border border-ink-950/10 bg-white p-2 shadow-soft"
      >
        <DropdownMenu.Label className="px-3 py-2 text-sm">
          <span className="block font-semibold">Mira Karim</span>
          <span className="text-slate-700">Product Lead</span>
        </DropdownMenu.Label>
        <DropdownMenu.Separator className="my-1 h-px bg-ink-950/10" />
        <DropdownMenu.Item
          className="flex items-center gap-2 rounded-control px-3 py-2 text-sm outline-none focus:bg-pearl-100"
          onSelect={onSignOut}
        >
          <LogOut aria-hidden="true" size={16} />
          Sign out
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
