import { delay, http, HttpResponse } from 'msw';

import {
  activity,
  alerts,
  cohorts,
  customerEvents,
  customers,
  experiments,
  reports,
  segments,
  trends,
  user,
  workspace,
} from '@/lib/mock/data';
import type {
  CustomerEvent,
  CustomerProfileResponse,
  CustomersResponse,
  Experiment,
  FunnelResponse,
  OverviewResponse,
  ReportDetailResponse,
  ReportsResponse,
} from '@/lib/types';
import { formatCurrency } from '@/lib/utils/format';

const apiDelay = 180;

export const handlers = [
  http.get('/api/overview', async ({ request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Overview metrics failed.' },
        { status: 503 },
      );
    }

    const overview: OverviewResponse = {
      activity,
      alerts,
      cohorts,
      kpis: [
        {
          delta: 8.4,
          series: [48, 52, 57, 61, 67, 72],
          title: 'Activation',
          trend: 'up',
          value: '72.4%',
        },
        {
          delta: 3.1,
          series: [68, 69, 71, 70, 74, 76],
          title: 'Retention',
          trend: 'up',
          value: '76.1%',
        },
        {
          delta: 12.7,
          series: [122, 130, 138, 144, 151, 166],
          title: 'Expansion revenue',
          trend: 'up',
          value: '$166K',
        },
        {
          delta: -4.2,
          series: [31, 29, 28, 24, 23, 21],
          title: 'At-risk accounts',
          trend: 'down',
          value: '21',
        },
      ],
      segments,
      trends,
      user,
      workspace,
    };

    return HttpResponse.json(overview);
  }),

  http.get('/api/funnels', async ({ request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Funnel data failed.' },
        { status: 503 },
      );
    }

    const url = new URL(request.url);
    const response: FunnelResponse = {
      filters: {
        channel: url.searchParams.get('channel') ?? 'All channels',
        dateRange: url.searchParams.get('dateRange') ?? 'Last 30 days',
        plan: url.searchParams.get('plan') ?? 'All plans',
        region: url.searchParams.get('region') ?? 'All regions',
      },
      opportunities: [
        {
          impact: '8.7K visitors affected',
          issue: 'Enterprise visitors leave before inviting a teammate.',
          recommendation:
            'Move team invite value proof into the trial checklist.',
          step: 'Invite team',
        },
        {
          impact: '$42K expansion pipeline',
          issue: 'Growth accounts pause after workspace activation.',
          recommendation: 'Show report templates immediately after activation.',
          step: 'Activate workspace',
        },
        {
          impact: '14% relative lift target',
          issue: 'Pricing visitors from paid search convert below average.',
          recommendation: 'Run a proof-point placement experiment.',
          step: 'Start trial',
        },
      ],
      segments: [
        { color: '#35D7A1', name: 'SMB', values: [100, 61, 42, 31, 18] },
        { color: '#6EA8FF', name: 'Enterprise', values: [100, 72, 58, 47, 33] },
      ],
      steps: [
        {
          conversion: 100,
          count: 48200,
          id: 'visit-pricing',
          name: 'Visit pricing',
        },
        {
          conversion: 64.2,
          count: 30944,
          id: 'start-trial',
          name: 'Start trial',
        },
        {
          conversion: 46.8,
          count: 22558,
          id: 'invite-team',
          name: 'Invite team',
        },
        {
          conversion: 35.9,
          count: 17308,
          id: 'activate-workspace',
          name: 'Activate workspace',
        },
        { conversion: 22.6, count: 10893, id: 'convert', name: 'Convert' },
      ],
    };

    return HttpResponse.json(response);
  }),

  http.get('/api/experiments', async ({ request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Experiment data failed.' },
        { status: 503 },
      );
    }

    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const query = url.searchParams.get('query')?.toLowerCase() ?? '';
    const owner = url.searchParams.get('owner');
    const filtered = experiments.filter((experiment) => {
      const matchesStatus = !status || experiment.status === status;
      const matchesOwner = !owner || experiment.owner === owner;
      const matchesQuery =
        !query ||
        experiment.name.toLowerCase().includes(query) ||
        experiment.metric.toLowerCase().includes(query);

      return matchesStatus && matchesOwner && matchesQuery;
    });

    return HttpResponse.json(filtered);
  }),

  http.post('/api/experiments', async ({ request }) => {
    await delay(apiDelay);
    const payload = (await request.json()) as Pick<
      Experiment,
      | 'audience'
      | 'endDate'
      | 'hypothesis'
      | 'metric'
      | 'name'
      | 'owner'
      | 'startDate'
    >;
    const experiment: Experiment = {
      ...payload,
      confidence: 0,
      decision: 'Draft experiment created for review.',
      id: `experiment-${experiments.length + 1}`,
      lift: 0,
      notes: [],
      relatedReportId: 'report-1',
      sampleSize: 0,
      status: 'Draft',
      variants: [
        { allocation: 50, conversion: 0, name: 'Control' },
        { allocation: 50, conversion: 0, name: 'Variant B' },
      ],
    };

    experiments.unshift(experiment);

    return HttpResponse.json(experiment, { status: 201 });
  }),

  http.patch('/api/experiments/:id/notes', async ({ params, request }) => {
    await delay(apiDelay);
    const { note } = (await request.json()) as { note: string };
    const experiment = experiments.find((item) => item.id === params.id);

    if (!experiment) {
      return HttpResponse.json(
        { message: 'Experiment not found.' },
        { status: 404 },
      );
    }

    if (note.toLowerCase().includes('fail')) {
      return HttpResponse.json(
        { message: 'Mock note save failed.' },
        { status: 500 },
      );
    }

    experiment.notes.unshift(note);
    return HttpResponse.json(experiment);
  }),

  http.get('/api/customers', async ({ request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Customer data failed.' },
        { status: 503 },
      );
    }

    const url = new URL(request.url);
    const query = url.searchParams.get('query')?.toLowerCase() ?? '';
    const plan = url.searchParams.get('plan') ?? 'All';
    const region = url.searchParams.get('region') ?? 'All';
    const risk = url.searchParams.get('risk') ?? 'All';
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '10');
    const sort = url.searchParams.get('sort') ?? 'healthScore';
    const direction = url.searchParams.get('direction') ?? 'desc';

    const filtered = customers
      .filter((customer) => {
        const matchesQuery =
          !query ||
          customer.company.toLowerCase().includes(query) ||
          customer.owner?.toLowerCase().includes(query);
        const matchesPlan = plan === 'All' || customer.plan === plan;
        const matchesRegion = region === 'All' || customer.region === region;
        const matchesRisk = risk === 'All' || customer.riskLevel === risk;

        return matchesQuery && matchesPlan && matchesRegion && matchesRisk;
      })
      .sort((a, b) => sortCustomers(a, b, sort, direction));

    const start = (page - 1) * pageSize;
    const response: CustomersResponse = {
      customers: filtered.slice(start, start + pageSize),
      page,
      pageSize,
      total: filtered.length,
    };

    return HttpResponse.json(response);
  }),

  http.get('/api/customers/:id', async ({ params, request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Customer profile failed.' },
        { status: 503 },
      );
    }

    const customer = customers.find((item) => item.id === params.id);

    if (!customer) {
      return HttpResponse.json(
        { message: 'Customer not found.' },
        { status: 404 },
      );
    }

    const timeline = customerEvents
      .filter((event) => event.customerId === customer.id)
      .sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt));
    const response: CustomerProfileResponse = {
      customer,
      healthBreakdown: [
        {
          label: 'Activation depth',
          reason:
            'Workspace adoption is strongest in reporting and saved views.',
          score: customer.adoptionScore,
        },
        {
          label: 'Support load',
          reason:
            customer.riskLevel === 'high'
              ? 'Open support threads are slowing the renewal path.'
              : 'Support volume is within the expected range.',
          score:
            customer.riskLevel === 'high'
              ? 42
              : customer.riskLevel === 'medium'
                ? 68
                : 84,
        },
        {
          label: 'Commercial signal',
          reason: 'Seat usage and renewal timing indicate expansion potential.',
          score: Math.min(96, customer.healthScore + 8),
        },
      ],
      metrics: [
        { label: 'MRR', value: formatCurrency(customer.mrr) },
        { label: 'Active users', value: String(customer.activeUsers) },
        { label: 'Adoption score', value: `${customer.adoptionScore}%` },
        {
          label: 'Open risks',
          value:
            customer.riskLevel === 'high'
              ? '3'
              : customer.riskLevel === 'medium'
                ? '1'
                : '0',
        },
        {
          label: 'Renewal date',
          value: new Date(customer.renewalDate).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }),
        },
      ],
      notes: timeline.filter((event) => event.type === 'note'),
      timeline,
    };

    return HttpResponse.json(response);
  }),

  http.post('/api/customers/:id/notes', async ({ params, request }) => {
    await delay(apiDelay);
    const { note } = (await request.json()) as { note: string };

    if (note.toLowerCase().includes('fail')) {
      return HttpResponse.json(
        { message: 'Mock note save failed.' },
        { status: 500 },
      );
    }

    const customer = customers.find((item) => item.id === params.id);

    if (!customer) {
      return HttpResponse.json(
        { message: 'Customer not found.' },
        { status: 404 },
      );
    }

    const event: CustomerEvent = {
      actor: user.name,
      customerId: customer.id,
      description: note,
      id: `event-note-${Date.now()}`,
      occurredAt: new Date().toISOString(),
      title: 'Customer note added',
      type: 'note',
    };
    customerEvents.unshift(event);

    return HttpResponse.json(event, { status: 201 });
  }),

  http.get('/api/reports', async ({ request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Report data failed.' },
        { status: 503 },
      );
    }

    const response: ReportsResponse = {
      reports,
      tags: [...new Set(reports.flatMap((report) => report.tags))],
    };

    return HttpResponse.json(response);
  }),

  http.get('/api/reports/:id', async ({ params, request }) => {
    await delay(apiDelay);
    if (shouldFail(request)) {
      return HttpResponse.json(
        { message: 'Report detail failed.' },
        { status: 503 },
      );
    }

    const report = reports.find((item) => item.id === params.id);

    if (!report) {
      return HttpResponse.json(
        { message: 'Report not found.' },
        { status: 404 },
      );
    }

    const response: ReportDetailResponse = {
      actions: [
        'Prioritize pricing proof placement for paid search visitors.',
        'Assign renewal-risk accounts to named owners before the next review.',
        'Promote saved report templates for Growth workspaces.',
      ],
      chart: trends[0],
      metrics: [
        { delta: 8.4, label: 'Activation', value: '72.4%' },
        { delta: 3.1, label: 'Retention', value: '76.1%' },
        { delta: 12.7, label: 'Expansion revenue', value: '$166K' },
      ],
      report,
      segmentRows: [
        {
          activation: 79,
          retention: 82,
          revenue: 42000,
          segment: 'Enterprise',
        },
        { activation: 68, retention: 71, revenue: 21000, segment: 'SMB' },
        {
          activation: 46,
          retention: 53,
          revenue: 8400,
          segment: 'Renewal risk',
        },
      ],
      summary:
        'Growth quality improved this cycle, led by Enterprise activation and stronger report adoption. Renewal-risk customers still need clearer ownership.',
    };

    return HttpResponse.json(response);
  }),
];

function shouldFail(request: Request) {
  return new URL(request.url).searchParams.get('error') === 'true';
}

function sortCustomers(
  a: (typeof customers)[number],
  b: (typeof customers)[number],
  sort: string,
  direction: string,
) {
  const factor = direction === 'asc' ? 1 : -1;

  if (sort === 'company') {
    return a.company.localeCompare(b.company) * factor;
  }

  if (sort === 'mrr') {
    return (a.mrr - b.mrr) * factor;
  }

  if (sort === 'lastActiveAt') {
    return (Date.parse(a.lastActiveAt) - Date.parse(b.lastActiveAt)) * factor;
  }

  return (a.healthScore - b.healthScore) * factor;
}
