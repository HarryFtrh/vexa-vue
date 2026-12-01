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

export const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'role-admin',
    name: 'Administrator',
    badgeVariant: 'primary',
    membersCount: 4,
    description:
      'Full unrestricted access across tenant settings, billing, RBAC policies, and queue operations.',
    permissions: [
      { module: 'Users & Teams', view: true, create: true, edit: true, delete: true },
      { module: 'Invoices & Billing', view: true, create: true, edit: true, delete: true },
      { module: 'Feature Flags', view: true, create: true, edit: true, delete: true },
      { module: 'Audit Logs', view: true, create: false, edit: false, delete: false },
      { module: 'API Keys & Webhooks', view: true, create: true, edit: true, delete: true },
      { module: 'Queues & System', view: true, create: true, edit: true, delete: true }
    ]
  },
  {
    id: 'role-maintainer',
    name: 'Maintainer',
    badgeVariant: 'info',
    membersCount: 9,
    description: 'Manage deployments, feature rollouts, queue retries, and operational health checks.',
    permissions: [
      { module: 'Users & Teams', view: true, create: true, edit: true, delete: false },
      { module: 'Invoices & Billing', view: true, create: false, edit: false, delete: false },
      { module: 'Feature Flags', view: true, create: true, edit: true, delete: false },
      { module: 'Audit Logs', view: true, create: false, edit: false, delete: false },
      { module: 'API Keys & Webhooks', view: true, create: true, edit: false, delete: false },
      { module: 'Queues & System', view: true, create: true, edit: true, delete: false }
    ]
  },
  {
    id: 'role-editor',
    name: 'Editor',
    badgeVariant: 'success',
    membersCount: 18,
    description: 'Create and update CRM records, invoices, kanban boards, and shared media assets.',
    permissions: [
      { module: 'Users & Teams', view: true, create: false, edit: false, delete: false },
      { module: 'Invoices & Billing', view: true, create: true, edit: true, delete: false },
      { module: 'Feature Flags', view: true, create: false, edit: false, delete: false },
      { module: 'Audit Logs', view: false, create: false, edit: false, delete: false },
      { module: 'API Keys & Webhooks', view: false, create: false, edit: false, delete: false },
      { module: 'Queues & System', view: false, create: false, edit: false, delete: false }
    ]
  },
  {
    id: 'role-auditor',
    name: 'Compliance Auditor',
    badgeVariant: 'warning',
    membersCount: 3,
    description: 'Read-only inspection of immutable audit trails, RLS policies, and financial ledgers.',
    permissions: [
      { module: 'Users & Teams', view: true, create: false, edit: false, delete: false },
      { module: 'Invoices & Billing', view: true, create: false, edit: false, delete: false },
      { module: 'Feature Flags', view: true, create: false, edit: false, delete: false },
      { module: 'Audit Logs', view: true, create: false, edit: false, delete: false },
      { module: 'API Keys & Webhooks', view: true, create: false, edit: false, delete: false },
      { module: 'Queues & System', view: true, create: false, edit: false, delete: false }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-9041',
    actor: 'Raka Pratama',
    actorEmail: 'raka@vexa.dev',
    action: 'updated',
    model: 'Invoice',
    recordId: 'INV-5035',
    ipAddress: '103.144.12.88',
    tenantName: 'Vexa Digital Corp',
    timestamp: '2026-11-28 23:41:12 UTC',
    before: { status: 'Sent', balance: 5219, paid_via: null },
    after: { status: 'Partial', balance: 1200, paid_via: 'Virtual Account BCA' }
  },
  {
    id: 'aud-9040',
    actor: 'Harry',
    actorEmail: 'harry@vexa.dev',
    action: 'updated',
    model: 'FeatureFlag',
    recordId: 'ai_invoice_ocr',
    ipAddress: '127.0.0.1',
    tenantName: 'Vexa Digital Corp',
    timestamp: '2026-11-28 22:18:04 UTC',
    before: { enabled: true, rollout_pct: 10 },
    after: { enabled: true, rollout_pct: 35 }
  },
  {
    id: 'aud-9039',
    actor: 'Siti Rahma',
    actorEmail: 'siti@finflow.id',
    action: 'created',
    model: 'User',
    recordId: 'u-7821',
    ipAddress: '182.253.40.19',
    tenantName: 'Vexa Digital Corp',
    timestamp: '2026-11-28 19:05:49 UTC',
    before: null,
    after: { name: 'Reza Mahendra', email: 'reza@vexa.dev', role: 'Editor', plan: 'Enterprise' }
  },
  {
    id: 'aud-9038',
    actor: 'Fajar Nugroho',
    actorEmail: 'fajar@codebase.id',
    action: 'deleted',
    model: 'ApiToken',
    recordId: 'tok_live_old_ci',
    ipAddress: '36.88.110.4',
    tenantName: 'Garuda Cloud Systems',
    timestamp: '2026-11-28 15:32:10 UTC',
    before: { name: 'Legacy Jenkins Runner', scopes: ['read:users', 'write:deploy'] },
    after: null
  }
];

export const INITIAL_FEATURE_FLAGS: FeatureFlagItem[] = [
  {
    key: 'new_checkout_v2',
    name: 'One-Click QRIS & VA Checkout',
    description: 'Streamlined payment sheet with instant webhook reconciliation (`syathir-sign`).',
    scope: 'percentage',
    enabled: true,
    rolloutPct: 50,
    updatedAt: '12 mins ago'
  },
  {
    key: 'ai_invoice_ocr',
    name: 'AI Receipt & Invoice Extraction',
    description: 'Automatically parse uploaded PDF/image invoices via background `JobChain`.',
    scope: 'percentage',
    enabled: true,
    rolloutPct: 35,
    updatedAt: '1 hour ago'
  },
  {
    key: 'passkey_enforcement',
    name: 'Require WebAuthn Passkey for Admins',
    description: 'Enforce hardware security key or biometric Passkey login for Administrator role.',
    scope: 'tenant',
    enabled: false,
    rolloutPct: 100,
    updatedAt: 'Yesterday'
  },
  {
    key: 'realtime_presence_ws',
    name: 'Live Cursor & Room Presence (`WebSocketHub`)',
    description: 'Broadcast online/busy indicators across Kanban and Chat channels.',
    scope: 'global',
    enabled: true,
    rolloutPct: 100,
    updatedAt: '3 days ago'
  }
];

export const INITIAL_HEALTH_PROBES: HealthProbeItem[] = [
  {
    name: 'PostgreSQL Primary (RLS)',
    driver: 'syathir-orm · sea-orm 1.1',
    status: 'pass',
    latencyMs: 2,
    detail: 'Pool 8/20 active · FORCE ROW LEVEL SECURITY verified'
  },
  {
    name: 'Redis Cache & Limiter',
    driver: 'syathir-cache · redis 7.4',
    status: 'pass',
    latencyMs: 1,
    detail: 'SWR + SingleFlight lock operational'
  },
  {
    name: 'Object Storage (S3 / Local)',
    driver: 'syathir-storage',
    status: 'pass',
    latencyMs: 6,
    detail: 'Presigned PUT/GET URLs active · 8.3 short-name guard enabled'
  },
  {
    name: 'Full-Text Search Index',
    driver: 'syathir-scout · meilisearch',
    status: 'pass',
    latencyMs: 4,
    detail: '3 indexed collections (users, invoices, kanban)'
  },
  {
    name: 'OTLP Trace Collector',
    driver: 'syathir-telemetry · /v1/traces',
    status: 'warn',
    latencyMs: 19,
    detail: 'Batch buffer 4/64 spans · sampling 100%'
  }
];

export const INITIAL_FAILED_JOBS: FailedQueueJob[] = [
  {
    id: 'job_dlq_0195a8f1',
    jobName: 'send_invoice_email',
    queue: 'emails',
    attempts: 5,
    error: 'SMTP 451 4.7.1 Upstream rate limit exceeded on smtp.provider.example',
    failedAt: '2026-11-28 23:14:09 UTC',
    payload: '{"invoice_id":"INV-5033","recipient":"siti@finflow.id"}'
  },
  {
    id: 'job_dlq_0195a7c4',
    jobName: 'sync_meilisearch_documents',
    queue: 'scout',
    attempts: 3,
    error: 'Job execution timed out after 30s (`SyathirError::Timeout`)',
    failedAt: '2026-11-28 21:02:44 UTC',
    payload: '{"index":"invoices","batch_size":250}'
  },
  {
    id: 'job_dlq_0195a310',
    jobName: 'deliver_outbound_webhook',
    queue: 'webhooks',
    attempts: 4,
    error: 'HTTP 502 Bad Gateway from https://erp.nusantara.io/webhooks/vexa',
    failedAt: '2026-11-28 18:47:31 UTC',
    payload: '{"event":"invoice.paid","id":"INV-5036"}'
  }
];

export const INITIAL_API_TOKENS: ApiTokenItem[] = [
  {
    id: 'tok-1',
    name: 'Production Kiri Worker CLI',
    prefix: 'sya_live_9f82...c41a',
    scopes: ['queue:write', 'users:read', 'metrics:read'],
    lastUsedAt: '2 mins ago',
    createdAt: '2026-10-14'
  },
  {
    id: 'tok-2',
    name: 'GitHub Actions CI Deployer',
    prefix: 'sya_live_3b19...88e0',
    scopes: ['schema:check', 'cache:flush'],
    lastUsedAt: '4 hours ago',
    createdAt: '2026-11-02'
  }
];

export const INITIAL_WEBHOOKS: WebhookEndpointItem[] = [
  {
    id: 'wh-1',
    url: 'https://erp.vexa.dev/webhooks/syathir',
    events: ['invoice.paid', 'user.created', 'subscription.updated'],
    secretPreview: 'whsec_7f91...e82b',
    active: true
  },
  {
    id: 'wh-2',
    url: 'https://hooks.slack.com/services/T00/B00/XXXX',
    events: ['queue.dlq_alert', 'security.login_lockout'],
    secretPreview: 'whsec_2c44...19a0',
    active: true
  }
];
