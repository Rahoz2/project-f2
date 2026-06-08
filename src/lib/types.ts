export type Workspace = {
  id: string;
  name: string;
  slug: string;
  plan: 'Scale' | 'Enterprise';
  createdAt: string;
  membersCount: number;
  brandColor: string;
};

export type User = {
  id: string;
  name: string;
  role: string;
  email: string;
  avatarInitials: string;
  timezone: string;
};

export type MetricSeries = {
  id: string;
  metricKey: string;
  label: string;
  interval: 'weekly' | 'monthly';
  points: { date: string; value: number }[];
};

export type ExperimentStatus = 'Draft' | 'Running' | 'Paused' | 'Completed';

export type Experiment = {
  id: string;
  name: string;
  hypothesis: string;
  status: ExperimentStatus;
  owner: string;
  metric: string;
  audience: string;
  variants: { name: string; allocation: number; conversion: number }[];
  lift: number;
  confidence: number;
  sampleSize: number;
  startDate: string;
  endDate: string;
  notes: string[];
  decision: string;
  relatedReportId: string;
};

export type Customer = {
  id: string;
  company: string;
  plan: 'Starter' | 'Growth' | 'Enterprise';
  stage: 'Trial' | 'Active' | 'Expansion' | 'At Risk';
  healthScore: number;
  mrr: number;
  owner: string | null;
  riskLevel: 'low' | 'medium' | 'high';
  lastActiveAt: string;
  region: 'NA' | 'EMEA' | 'APAC' | 'LATAM';
  renewalDate: string;
  activeUsers: number;
  adoptionScore: number;
};

export type CustomerEventType =
  | 'feature_adoption'
  | 'support_ticket'
  | 'experiment_exposure'
  | 'note'
  | 'billing_change';

export type CustomerEvent = {
  id: string;
  customerId: string;
  type: CustomerEventType;
  title: string;
  description: string;
  occurredAt: string;
  actor: string;
};

export type Segment = {
  id: string;
  name: string;
  rules: string;
  customerCount: number;
  colorToken: 'mint' | 'blue' | 'coral' | 'ink';
};

export type Report = {
  id: string;
  title: string;
  owner: string;
  tags: string[];
  sections: ReportSection[];
  updatedAt: string;
  status: 'Draft' | 'Published' | 'Archived';
};

export type ReportSection = {
  id: string;
  title: string;
  type: 'summary' | 'metrics' | 'chart' | 'segmentTable' | 'actions';
  enabled: boolean;
};

export type Alert = {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  title: string;
  recommendation: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  description: string;
  occurredAt: string;
  type: 'experiment' | 'report' | 'customer';
};

export type OverviewResponse = {
  workspace: Workspace;
  user: User;
  kpis: {
    title: string;
    value: string;
    delta: number;
    trend: 'up' | 'down';
    series: number[];
  }[];
  trends: MetricSeries[];
  cohorts: { month: string; values: number[] }[];
  alerts: Alert[];
  activity: ActivityItem[];
  segments: Segment[];
};

export type FunnelResponse = {
  filters: {
    dateRange: string;
    channel: string;
    region: string;
    plan: string;
  };
  steps: { id: string; name: string; count: number; conversion: number }[];
  segments: { name: string; values: number[]; color: string }[];
  opportunities: {
    step: string;
    issue: string;
    impact: string;
    recommendation: string;
  }[];
};

export type CustomersResponse = {
  customers: Customer[];
  total: number;
  page: number;
  pageSize: number;
};

export type CustomerProfileResponse = {
  customer: Customer;
  timeline: CustomerEvent[];
  notes: CustomerEvent[];
  metrics: {
    label: string;
    value: string;
    delta?: string;
  }[];
  healthBreakdown: {
    label: string;
    score: number;
    reason: string;
  }[];
};

export type ReportsResponse = {
  reports: Report[];
  tags: string[];
};

export type ReportDetailResponse = {
  report: Report;
  summary: string;
  metrics: { label: string; value: string; delta: number }[];
  chart: MetricSeries;
  segmentRows: {
    segment: string;
    activation: number;
    retention: number;
    revenue: number;
  }[];
  actions: string[];
};
