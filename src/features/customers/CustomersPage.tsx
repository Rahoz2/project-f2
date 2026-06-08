import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { DataTable } from '@/components/data-table/DataTable';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useCustomers } from '@/lib/api/hooks';
import type { Customer } from '@/lib/types';
import { cx } from '@/lib/utils/cx';
import { formatCurrency, healthScoreLabel } from '@/lib/utils/format';

const columnHelper = createColumnHelper<Customer>();

type CustomerFilterKey = 'plan' | 'region' | 'risk';

const savedViews: {
  label: string;
  params: Partial<Record<CustomerFilterKey, string>>;
}[] = [
  { label: 'All accounts', params: { risk: 'All' } },
  { label: 'High risk', params: { risk: 'high' } },
  { label: 'Enterprise', params: { plan: 'Enterprise' } },
  { label: 'EMEA', params: { region: 'EMEA' } },
];

export default function CustomersPage() {
  const [searchParams, setSearchParams] = useSearchParams({
    direction: 'desc',
    page: '1',
    pageSize: '10',
    plan: 'All',
    query: '',
    region: 'All',
    risk: 'All',
    sort: 'healthScore',
  });
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [visibleColumns, setVisibleColumns] = useState({
    mrr: true,
    owner: true,
    riskLevel: true,
  });
  const customers = useCustomers(searchParams);
  const page = Number(searchParams.get('page') ?? '1');
  const pageSize = Number(searchParams.get('pageSize') ?? '10');

  const updateParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams);
      next.set(key, value);
      if (key !== 'page') {
        next.set('page', '1');
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const sortBy = useCallback(
    (column: string) => {
      const currentSort = searchParams.get('sort');
      const currentDirection = searchParams.get('direction') ?? 'desc';
      const next = new URLSearchParams(searchParams);
      next.set('sort', column);
      next.set(
        'direction',
        column === currentSort && currentDirection === 'desc' ? 'asc' : 'desc',
      );
      next.set('page', '1');
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const columns = useMemo(
    () => [
      columnHelper.display({
        cell: ({ row }) => (
          <input
            aria-label={`Select ${row.original.company}`}
            checked={selectedIds.has(row.original.id)}
            onChange={(event) => {
              setSelectedIds((current) => {
                const next = new Set(current);
                if (event.target.checked) {
                  next.add(row.original.id);
                } else {
                  next.delete(row.original.id);
                }
                return next;
              });
            }}
            type="checkbox"
          />
        ),
        header: () => <span className="sr-only">Select</span>,
        id: 'select',
      }),
      columnHelper.accessor('company', {
        cell: (info) => (
          <button
            className="max-w-[260px] truncate text-left font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-mint-400"
            onClick={() => setSelectedCustomer(info.row.original)}
            type="button"
          >
            {info.getValue()}
          </button>
        ),
        header: () => (
          <SortButton label="Company" onClick={() => sortBy('company')} />
        ),
      }),
      columnHelper.accessor('plan', {
        cell: (info) => <Badge>{info.getValue()}</Badge>,
        header: 'Plan',
      }),
      columnHelper.accessor('stage', {
        header: 'Stage',
      }),
      columnHelper.accessor('healthScore', {
        cell: (info) => (
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold tabular-nums">
              {info.getValue()}
            </span>
            <StatusBadge status={healthScoreLabel(info.getValue())} />
          </div>
        ),
        header: () => (
          <SortButton label="Health" onClick={() => sortBy('healthScore')} />
        ),
      }),
      ...(visibleColumns.mrr
        ? [
            columnHelper.accessor('mrr', {
              cell: (info) => formatCurrency(info.getValue()),
              header: () => (
                <SortButton label="MRR" onClick={() => sortBy('mrr')} />
              ),
            }),
          ]
        : []),
      ...(visibleColumns.owner
        ? [
            columnHelper.accessor('owner', {
              cell: (info) => info.getValue() ?? 'Unassigned',
              header: 'Owner',
            }),
          ]
        : []),
      columnHelper.accessor('lastActiveAt', {
        cell: (info) =>
          new Date(info.getValue()).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
          }),
        header: () => (
          <SortButton
            label="Last active"
            onClick={() => sortBy('lastActiveAt')}
          />
        ),
      }),
      ...(visibleColumns.riskLevel
        ? [
            columnHelper.accessor('riskLevel', {
              cell: (info) => <StatusBadge status={info.getValue()} />,
              header: 'Risk',
            }),
          ]
        : []),
      columnHelper.display({
        cell: ({ row }) => (
          <Button asChild variant="secondary">
            <Link to={`/app/customers/${row.original.id}`}>Profile</Link>
          </Button>
        ),
        header: 'Actions',
        id: 'actions',
      }),
    ],
    [selectedIds, sortBy, visibleColumns],
  );

  const table = useReactTable({
    columns,
    data: customers.data?.customers ?? [],
    getCoreRowModel: getCoreRowModel(),
  });

  if (customers.isLoading) {
    return (
      <div className="grid gap-5">
        <Skeleton variant="card" />
        <Skeleton variant="chart" />
      </div>
    );
  }

  if (customers.isError) {
    return (
      <ErrorState
        action={
          <Button onClick={() => void customers.refetch()}>
            <RotateCcw aria-hidden="true" size={17} />
            Retry customers
          </Button>
        }
        description={customers.error.message}
        title="Customers failed to load"
      />
    );
  }

  const response = customers.data;

  if (!response) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(response.total / pageSize));

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-700">
          Customers
        </p>
        <h1 className="mt-2 text-3xl font-semibold">
          Customer health and lifecycle
        </h1>
        <p className="mt-2 max-w-2xl text-slate-700">
          Sort, filter, page, select, and inspect accounts with realistic
          customer health signals.
        </p>
      </header>

      <section className="grid gap-4 rounded-card border border-ink-950/10 bg-white p-4 shadow-soft">
        <div className="flex flex-wrap gap-2">
          {savedViews.map((view) => (
            <Button
              key={view.label}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                Object.entries(view.params).forEach(([key, value]) => {
                  if (value) {
                    next.set(key, value);
                  }
                });
                next.set('page', '1');
                setSearchParams(next);
              }}
              variant="secondary"
            >
              {view.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_repeat(3,180px)]">
          <label className="grid gap-2 text-sm font-semibold">
            Search
            <input
              className="field"
              onChange={(event) => updateParam('query', event.target.value)}
              placeholder="Company or owner"
              value={searchParams.get('query') ?? ''}
            />
          </label>
          <SelectFilter
            label="Plan"
            onChange={(value) => updateParam('plan', value)}
            options={['All', 'Starter', 'Growth', 'Enterprise']}
            value={searchParams.get('plan') ?? 'All'}
          />
          <SelectFilter
            label="Region"
            onChange={(value) => updateParam('region', value)}
            options={['All', 'NA', 'EMEA', 'APAC', 'LATAM']}
            value={searchParams.get('region') ?? 'All'}
          />
          <SelectFilter
            label="Risk"
            onChange={(value) => updateParam('risk', value)}
            options={['All', 'low', 'medium', 'high']}
            value={searchParams.get('risk') ?? 'All'}
          />
        </div>
      </section>

      <DataTable
        pagination={{
          canNext: page < totalPages,
          canPrevious: page > 1,
          label: `Page ${page} of ${totalPages} · ${response.total} customers`,
          onNext: () => updateParam('page', String(page + 1)),
          onPrevious: () => updateParam('page', String(page - 1)),
        }}
        title="Customer accounts"
        toolbar={
          <div className="flex flex-wrap gap-2">
            <BulkMenu count={selectedIds.size} />
            <ColumnMenu
              onToggle={(key) =>
                setVisibleColumns((current) => ({
                  ...current,
                  [key]: !current[key],
                }))
              }
              visibleColumns={visibleColumns}
            />
          </div>
        }
      >
        {response.customers.length === 0 ? (
          <div className="p-4">
            <EmptyState
              description="No customers match the active search and filters. Clear filters to return the table."
              title="No matching customers"
            />
          </div>
        ) : (
          <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      className="border-b border-ink-950/10 px-4 py-3 text-sm font-semibold text-slate-700"
                      key={header.id}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  className={cx(
                    'transition hover:bg-pearl-50',
                    selectedIds.has(row.original.id) && 'bg-mint-400/10',
                  )}
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      className="border-b border-ink-950/8 px-4 py-3 text-sm"
                      key={cell.id}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DataTable>

      <CustomerDrawer
        customer={selectedCustomer}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedCustomer(null);
          }
        }}
      />
    </div>
  );
}

function SortButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className="inline-flex items-center gap-1 font-semibold outline-none hover:text-ink-950 focus-visible:ring-2 focus-visible:ring-mint-400"
      onClick={onClick}
      type="button"
    >
      {label}
      <ChevronDown aria-hidden="true" size={14} />
    </button>
  );
}

function SelectFilter({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <select
        className="field"
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function BulkMenu({ count }: { count: number }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button disabled={count === 0} variant="secondary">
          Bulk actions ({count})
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content className="z-50 rounded-control border border-ink-950/10 bg-white p-2 shadow-soft">
        <DropdownMenu.Item
          className="rounded-md px-3 py-2 text-sm text-slate-700 outline-none"
          disabled
        >
          Assign owner unavailable in demo
        </DropdownMenu.Item>
        <DropdownMenu.Item
          className="rounded-md px-3 py-2 text-sm text-slate-700 outline-none"
          disabled
        >
          Export selected unavailable in demo
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

function ColumnMenu({
  onToggle,
  visibleColumns,
}: {
  onToggle: (key: keyof typeof visibleColumns) => void;
  visibleColumns: { mrr: boolean; owner: boolean; riskLevel: boolean };
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="secondary">Columns</Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content className="z-50 rounded-control border border-ink-950/10 bg-white p-2 shadow-soft">
        {Object.entries(visibleColumns).map(([key, visible]) => (
          <DropdownMenu.CheckboxItem
            checked={visible}
            className="rounded-md px-3 py-2 text-sm outline-none focus:bg-pearl-100"
            key={key}
            onCheckedChange={() => onToggle(key as keyof typeof visibleColumns)}
          >
            {key}
          </DropdownMenu.CheckboxItem>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

function CustomerDrawer({
  customer,
  onOpenChange,
}: {
  customer: Customer | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer
      description={
        customer ? `${customer.plan} · ${customer.stage}` : undefined
      }
      onOpenChange={onOpenChange}
      open={Boolean(customer)}
      title={customer?.company ?? 'Customer details'}
    >
      {customer ? (
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Metric label="Health" value={`${customer.healthScore}`} />
            <Metric label="MRR" value={formatCurrency(customer.mrr)} />
            <Metric label="Owner" value={customer.owner ?? 'Unassigned'} />
            <Metric
              label="Last active"
              value={new Date(customer.lastActiveAt).toLocaleDateString()}
            />
          </div>
          <StatusBadge status={healthScoreLabel(customer.healthScore)} />
          <p className="text-sm leading-6 text-slate-700">
            {customer.company} is in {customer.region} with a{' '}
            {customer.riskLevel}
            -risk label. Open the full profile for timeline, notes, and health
            breakdown.
          </p>
          <Button asChild>
            <Link to={`/app/customers/${customer.id}`}>Open full profile</Link>
          </Button>
        </div>
      ) : null}
    </Drawer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-ink-950/10 bg-white p-3">
      <p className="text-xs font-semibold text-slate-700">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
