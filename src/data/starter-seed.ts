import { DEFAULT_PRIMARY_COLOR } from '../utils/theme';
import type { InvoiceRecord, KanbanColumn, NotificationItem, UserRecord } from './types';

export interface PermissionSet {
  module: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RoleDefinition {
  id: string;
  name: string;
  badgeVariant: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  membersCount: number;
  description: string;
  permissions: PermissionSet[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorEmail: string;
  action: 'created' | 'updated' | 'deleted';
  model: string;
  recordId: string;
  ipAddress: string;
  tenantName: string;
  timestamp: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export interface FeatureFlagItem {
  key: string;
  name: string;
  description: string;
  scope: 'global' | 'tenant' | 'percentage';
  enabled: boolean;
  rolloutPct: number;
  updatedAt: string;
}

export interface HealthProbeItem {
  name: string;
  driver: string;
  status: 'pass' | 'warn' | 'fail';
  latencyMs: number;
  detail: string;
}

export interface QueueStatsSummary {
  pending: number;
  inFlight: number;
  completedToday: number;
  failed: number;
  workersActive: number;
  drainTimeoutSecs: number;
}

export interface FailedQueueJob {
  id: string;
  jobName: string;
  queue: string;
  attempts: number;
  error: string;
  failedAt: string;
  payload: string;
}

export interface ApiTokenItem {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsedAt: string;
  createdAt: string;
}

export interface WebhookEndpointItem {
  id: string;
  url: string;
  events: string[];
  secretPreview: string;
  active: boolean;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Welcome to Vexa Starter',
    subtitle: 'Configure your API endpoint in .env to switch from mock to live mode.',
    time: 'Just now',
    read: false,
    initials: 'VX',
    color: 'primary'
  }
];

export const INITIAL_USERS: UserRecord[] = [
  {
    id: 'usr-01',
    name: 'Harry Ftrh',
    username: '@harry',
    email: 'admin@vexa.dev',
    role: 'Admin',
    plan: 'Enterprise',
    status: 'Active',
    billing: 'Auto Debit',
    avatarBg: DEFAULT_PRIMARY_COLOR,
    initials: 'HF',
    country: 'Indonesia',
    joinedAt: '2026-01-15'
  }
];

export const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'role-admin',
    name: 'Administrator',
    badgeVariant: 'primary',
    membersCount: 1,
    description: 'Full access across workspace settings, users, and billing.',
    permissions: [
      { module: 'Users & Teams', view: true, create: true, edit: true, delete: true },
      { module: 'Settings & Billing', view: true, create: true, edit: true, delete: true }
    ]
  }
];

export const INITIAL_INVOICES: InvoiceRecord[] = [];
export const INITIAL_KANBAN: KanbanColumn[] = [];
export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [];
export const INITIAL_FEATURE_FLAGS: FeatureFlagItem[] = [];
export const INITIAL_HEALTH_PROBES: HealthProbeItem[] = [];
export const INITIAL_FAILED_JOBS: FailedQueueJob[] = [];
export const INITIAL_API_TOKENS: ApiTokenItem[] = [];
export const INITIAL_WEBHOOKS: WebhookEndpointItem[] = [];
