import { MOCK_CURRENT_DATE } from '@/lib/constants';
import type {
  ActivityItem,
  Alert,
  Customer,
  CustomerEvent,
  CustomerEventType,
  Experiment,
  ExperimentStatus,
  MetricSeries,
  Report,
  Segment,
  User,
  Workspace,
} from '@/lib/types';
import { daysAgo } from '@/lib/utils/format';

const owners = [
  'Mira Chen',
  'Jon Bell',
  'Avery Shah',
  'Nadia Karim',
  'Theo Walker',
  'Priya Nair',
];

const companyRoots = [
  'Kestrel',
  'Brightlane',
  'Atlas',
  'Copperline',
  'Juniper',
  'Orbit',
  'Northpond',
  'Velora',
  'SignalNest',
  'Bluepeak',
  'Tandem',
  'Halcyon',
  'Waymark',
  'Cloudforge',
  'Pioneer',
  'Framewell',
  'Luma',
  'Mercury',
  'Beacon',
  'Redwood',
];

const suffixes = [
  'Analytics',
  'Systems',
  'Health',
  'Commerce',
  'Cloud',
  'Studios',
  'Finance',
  'Logistics',
];

export const workspace: Workspace = {
  brandColor: '#35D7A1',
  createdAt: '2024-03-14T09:30:00.000Z',
  id: 'workspace-aurora-labs',
  membersCount: 48,
  name: 'Aurora Labs',
  plan: 'Enterprise',
  slug: 'aurora-labs',
};

export const user: User = {
  avatarInitials: 'MK',
  email: 'mira@auroralabs.example',
  id: 'user-mira',
  name: 'Mira Karim',
  role: 'Product Lead',
  timezone: 'Asia/Baghdad',
};

export const segments: Segment[] = [
  {
    colorToken: 'mint',
    customerCount: 812,
    id: 'segment-enterprise',
    name: 'Enterprise expansion',
    rules: 'Enterprise plan with adoption over 70%',
  },
  {
    colorToken: 'blue',
    customerCount: 1384,
    id: 'segment-smb',
    name: 'SMB self-serve',
    rules: 'Starter or Growth plan, under 50 active users',
  },
  {
    colorToken: 'coral',
    customerCount: 94,
    id: 'segment-risk',
    name: 'Renewal risk',
    rules: 'Health under 55 or renewal inside 45 days',
  },
  {
    colorToken: 'ink',
    customerCount: 0,
    id: 'segment-empty',
    name: 'Dormant beta',
    rules: 'Beta cohort without usage in the last quarter',
  },
];

export const trends: MetricSeries[] = [
  createSeries('activation', 'Activation', 52, 5),
  createSeries('retention', 'Retention', 68, 3),
  createSeries('expansion', 'Expansion revenue', 25, 6),
];

export const customers: Customer[] = Array.from({ length: 64 }, (_, index) => {
  const plan = (['Starter', 'Growth', 'Enterprise'] as const)[index % 3];
  const stage = (['Trial', 'Active', 'Expansion', 'At Risk'] as const)[
    index % 4
  ];
  const healthScore = Math.max(22, Math.min(96, 94 - ((index * 7) % 73)));
  const riskLevel =
    healthScore < 50 ? 'high' : healthScore < 72 ? 'medium' : 'low';
  const company =
    index === 9
      ? 'International Cooperative for Longform Revenue Operations'
      : `${companyRoots[index % companyRoots.length]} ${
          suffixes[index % suffixes.length]
        }`;

  return {
    activeUsers: 18 + ((index * 13) % 280),
    adoptionScore: Math.max(
      18,
      Math.min(97, healthScore + ((index % 5) - 2) * 4),
    ),
    company,
    healthScore,
    id: `customer-${String(index + 1).padStart(2, '0')}`,
    lastActiveAt: daysAgo((index * 3) % 45),
    mrr: 900 + ((index * 1375) % 24000),
    owner: index % 13 === 0 ? null : owners[index % owners.length],
    plan,
    region: (['NA', 'EMEA', 'APAC', 'LATAM'] as const)[index % 4],
    renewalDate: daysAgo(-20 - ((index * 5) % 180)),
    riskLevel,
    stage,
  };
});

export const customerEvents: CustomerEvent[] = customers.flatMap(
  (customer, index) =>
    Array.from({ length: 2 }, (_, eventIndex) => {
      const type = (
        [
          'feature_adoption',
          'support_ticket',
          'experiment_exposure',
          'note',
          'billing_change',
        ] as CustomerEventType[]
      )[(index + eventIndex) % 5];

      return {
        actor: owners[(index + eventIndex) % owners.length],
        customerId: customer.id,
        description: eventDescription(type, customer.company),
        id: `event-${customer.id}-${eventIndex + 1}`,
        occurredAt: daysAgo(index + eventIndex * 4),
        title: eventTitle(type),
        type,
      };
    }),
);

export const experiments: Experiment[] = Array.from(
  { length: 12 },
  (_, index) => {
    const status = (
      ['Draft', 'Running', 'Paused', 'Completed'] as ExperimentStatus[]
    )[index % 4];

    return {
      audience: index % 2 === 0 ? 'SMB self-serve' : 'Enterprise expansion',
      confidence: 72 + ((index * 7) % 27),
      decision:
        status === 'Completed'
          ? 'Ship variant B to the selected audience.'
          : 'Monitor until sample reaches the planned threshold.',
      endDate: daysAgo(-14 - index * 3),
      hypothesis: `Improving the ${index % 2 === 0 ? 'trial activation' : 'upgrade'} path will increase qualified conversion without adding support load.`,
      id: `experiment-${index + 1}`,
      lift: Number((1.8 + index * 0.9).toFixed(1)),
      metric: index % 2 === 0 ? 'Activation' : 'Expansion revenue',
      name: [
        'Pricing proof placement',
        'Invite teammate prompt',
        'Trial checklist sequence',
        'Enterprise handoff timing',
        'Saved report onboarding',
        'Upgrade confirmation copy',
        'Workspace template picker',
        'Risk alert timing',
        'Plan comparison layout',
        'Activation email cadence',
        'In-app benchmark panel',
        'Renewal nudge priority',
      ][index],
      notes: [
        `Initial read suggests ${status.toLowerCase()} status is stable.`,
      ],
      owner: owners[index % owners.length],
      relatedReportId: `report-${(index % 8) + 1}`,
      sampleSize: 1800 + index * 420,
      startDate: daysAgo(28 + index * 2),
      status,
      variants: [
        { allocation: 50, conversion: 12 + index, name: 'Control' },
        { allocation: 50, conversion: 14 + index * 1.2, name: 'Variant B' },
      ],
    };
  },
);

export const reports: Report[] = Array.from({ length: 8 }, (_, index) => ({
  id: `report-${index + 1}`,
  owner: owners[index % owners.length],
  sections: [
    { enabled: true, id: 'summary', title: 'Summary', type: 'summary' },
    { enabled: true, id: 'metrics', title: 'Key metrics', type: 'metrics' },
    { enabled: true, id: 'chart', title: 'Chart', type: 'chart' },
    {
      enabled: index % 2 === 0,
      id: 'segment-table',
      title: 'Segment table',
      type: 'segmentTable',
    },
    { enabled: true, id: 'actions', title: 'Next actions', type: 'actions' },
  ],
  status: index === 1 ? 'Draft' : index === 7 ? 'Archived' : 'Published',
  tags: [
    index % 2 === 0 ? 'Activation' : 'Retention',
    index % 3 === 0 ? 'Enterprise' : 'Self-serve',
  ],
  title: [
    'Weekly growth signal review',
    'Trial activation deep dive',
    'Enterprise expansion health',
    'Risk cohort movement',
    'Experiment decision log',
    'Customer lifecycle summary',
    'Pricing conversion readout',
    'Retention quality monitor',
  ][index],
  updatedAt: daysAgo(index * 3 + 1),
}));

export const alerts: Alert[] = [
  {
    id: 'alert-risk',
    priority: 'High',
    recommendation:
      'Review high-risk renewals and assign owners before Monday.',
    title: 'At-risk accounts increased in EMEA',
  },
  {
    id: 'alert-activation',
    priority: 'Medium',
    recommendation:
      'Compare onboarding checklist completion for SMB and Enterprise.',
    title: 'Activation dipped after pricing-page traffic spike',
  },
  {
    id: 'alert-expansion',
    priority: 'Low',
    recommendation: 'Promote saved report templates to Growth workspaces.',
    title: 'Expansion signal improved in reporting-heavy accounts',
  },
];

export const activity: ActivityItem[] = [
  {
    description: 'Variant B crossed 92% confidence with a 6.2% lift.',
    id: 'activity-1',
    occurredAt: daysAgo(1),
    title: 'Experiment update: Invite teammate prompt',
    type: 'experiment',
  },
  {
    description: 'Weekly growth signal review exported as CSV.',
    id: 'activity-2',
    occurredAt: daysAgo(2),
    title: 'Report exported',
    type: 'report',
  },
  {
    description: 'Copperline Commerce moved from Watch to Healthy.',
    id: 'activity-3',
    occurredAt: daysAgo(3),
    title: 'Customer health changed',
    type: 'customer',
  },
];

export const cohorts = Array.from({ length: 6 }, (_, row) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][row],
  values: Array.from({ length: 6 }, (_, column) =>
    Math.max(
      28,
      Math.round(87 - row * 4 - column * 7 + ((row + column) % 3) * 2),
    ),
  ),
}));

function createSeries(
  id: string,
  label: string,
  base: number,
  lift: number,
): MetricSeries {
  return {
    id: `series-${id}`,
    interval: 'weekly',
    label,
    metricKey: id,
    points: Array.from({ length: 12 }, (_, index) => ({
      date: daysAgo((11 - index) * 7),
      value: Number((base + index * lift + Math.sin(index) * 3).toFixed(1)),
    })),
  };
}

function eventTitle(type: CustomerEventType) {
  const titles: Record<CustomerEventType, string> = {
    billing_change: 'Billing plan changed',
    experiment_exposure: 'Experiment exposure recorded',
    feature_adoption: 'Feature adoption milestone',
    note: 'Customer note added',
    support_ticket: 'Support ticket opened',
  };

  return titles[type];
}

function eventDescription(type: CustomerEventType, company: string) {
  const descriptions: Record<CustomerEventType, string> = {
    billing_change: `${company} updated billing seats after workspace growth.`,
    experiment_exposure: `${company} entered a pricing proof experiment cohort.`,
    feature_adoption: `${company} adopted saved reports across the workspace.`,
    note: `Customer success logged a renewal planning note for ${company}.`,
    support_ticket: `${company} reported a permissions issue during onboarding.`,
  };

  return descriptions[type];
}

export const mockCurrentDate = MOCK_CURRENT_DATE;
