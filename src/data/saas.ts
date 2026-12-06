export type PaymentCard = {
  id: string;
  brand: 'Visa' | 'Mastercard' | 'Amex';
  last4: string;
  expiry: string;
  holder: string;
  isDefault: boolean;
};

export type BillingInvoice = {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'Paid' | 'Scheduled';
  method: string;
};

export type ApiKeyRow = {
  id: string;
  name: string;
  prefix: string;
  env: 'Production' | 'Sandbox';
  scopes: string[];
  lastUsed: string;
  status: 'Active' | 'Revoked';
};

export type WebhookEndpoint = {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  successRate: string;
  lastDelivery: string;
};

export type StorageFile = {
  id: string;
  name: string;
  folder: 'Invoices' | 'Brand Assets' | 'Exports' | 'Contracts';
  kind: 'pdf' | 'image' | 'csv' | 'json';
  size: string;
  updatedAt: string;
  owner: string;
  bucketPath: string;
};

export const INITIAL_PAYMENT_CARDS: PaymentCard[] = [
  {
    id: 'pm_1',
    brand: 'Visa',
    last4: '4242',
    expiry: '08/28',
    holder: 'Vexa Labs Inc.',
    isDefault: true
  },
  {
    id: 'pm_2',
    brand: 'Mastercard',
    last4: '8819',
    expiry: '11/27',
    holder: 'Harry Pratama',
    isDefault: false
  }
];

export const INITIAL_BILLING_HISTORY: BillingInvoice[] = [
  {
    id: 'INV-2026-1101',
    date: 'Nov 01, 2026',
    description: 'Vexa Enterprise · Monthly Seat License (18 seats)',
    amount: 299,
    status: 'Paid',
    method: 'Visa •••• 4242'
  },
  {
    id: 'INV-2026-1001',
    date: 'Oct 01, 2026',
    description: 'Vexa Enterprise · Monthly Seat License (16 seats)',
    amount: 299,
    status: 'Paid',
    method: 'Visa •••• 4242'
  },
  {
    id: 'INV-2026-0901',
    date: 'Sep 01, 2026',
    description: 'Vexa Enterprise + Extra S3 Region Add-on',
    amount: 349,
    status: 'Paid',
    method: 'Visa •••• 4242'
  },
  {
    id: 'INV-2026-0801',
    date: 'Aug 01, 2026',
    description: 'Vexa Enterprise · Monthly Seat License (15 seats)',
    amount: 299,
    status: 'Paid',
    method: 'Mastercard •••• 8819'
  },
  {
    id: 'INV-2026-1201',
    date: 'Dec 01, 2026',
    description: 'Upcoming Renewal · Vexa Enterprise (Auto-billed)',
    amount: 299,
    status: 'Scheduled',
    method: 'Visa •••• 4242'
  }
];

export const BILLING_USAGE_METERS = [
  {
    label: 'Active Team Seats',
    detail: '18 / 25 seats',
    value: 72,
    tone: 'primary' as const,
    note: '7 seats remaining before auto-scale'
  },
  {
    label: 'API Requests (Monthly)',
    detail: '842,190 / 1,000,000 req',
    value: 84,
    tone: 'warning' as const,
    note: 'Approaching soft quota alert at 90%'
  },
  {
    label: 'Object Storage (S3 Multi-Region)',
    detail: '148.4 / 500 GB',
    value: 30,
    tone: 'success' as const,
    note: 'Includes encrypted audit snapshots'
  },
  {
    label: 'Webhook Deliveries',
    detail: '94,320 / 250,000 events',
    value: 38,
    tone: 'primary' as const,
    note: '99.98% 2xx delivery success rate'
  }
];

export const API_SCOPE_OPTIONS = [
  { value: 'users:read', label: 'users:read', description: 'List and inspect workspace users' },
  { value: 'users:write', label: 'users:write', description: 'Invite and modify user roles' },
  { value: 'invoices:read', label: 'invoices:read', description: 'Read invoices and receipts' },
  { value: 'invoices:write', label: 'invoices:write', description: 'Create and settle invoices' },
  { value: 'webhooks:manage', label: 'webhooks:manage', description: 'Manage webhook endpoints' }
];

export const WEBHOOK_EVENT_OPTIONS = [
  { value: 'invoice.paid', label: 'invoice.paid', description: 'Fired when payment clears' },
  { value: 'invoice.overdue', label: 'invoice.overdue', description: 'Fired past due date' },
  { value: 'user.invited', label: 'user.invited', description: 'Fired on team invite' },
  {
    value: 'tenant.updated',
    label: 'tenant.updated',
    description: 'Fired when workspace access policies change'
  }
];

export const INITIAL_API_KEYS: ApiKeyRow[] = [
  {
    id: 'key_1',
    name: 'Production ERP Sync',
    prefix: 'vx_live_98a4...f12c',
    env: 'Production',
    scopes: ['users:read', 'invoices:read', 'invoices:write'],
    lastUsed: '2 mins ago',
    status: 'Active'
  },
  {
    id: 'key_2',
    name: 'CI/CD Telemetry Worker',
    prefix: 'vx_live_41b9...8d01',
    env: 'Production',
    scopes: ['users:read', 'webhooks:manage'],
    lastUsed: '14 mins ago',
    status: 'Active'
  },
  {
    id: 'key_3',
    name: 'Local Staging Client',
    prefix: 'vx_test_77c2...a910',
    env: 'Sandbox',
    scopes: ['users:read', 'invoices:read'],
    lastUsed: '3 days ago',
    status: 'Active'
  }
];

export const INITIAL_WEBHOOK_ENDPOINTS: WebhookEndpoint[] = [
  {
    id: 'wh_1',
    url: 'https://api.nusantararetail.co.id/webhooks/vexa',
    events: ['invoice.paid', 'invoice.overdue'],
    active: true,
    successRate: '99.98%',
    lastDelivery: '200 OK · 118ms'
  },
  {
    id: 'wh_2',
    url: 'https://hooks.slack.com/services/T04VEXA/B09OPS/9xK1',
    events: ['user.invited', 'tenant.updated'],
    active: true,
    successRate: '100%',
    lastDelivery: '200 OK · 84ms'
  }
];

export const INITIAL_WEBHOOK_LOGS = [
  {
    id: 'dl_1',
    title: 'POST invoice.paid → 200 OK',
    description: 'https://api.nusantararetail.co.id/webhooks/vexa',
    time: '3m ago',
    tone: 'success' as const,
    badge: '118ms',
    meta: 'evt_01JFX98A · sig_sha256 verified'
  },
  {
    id: 'dl_2',
    title: 'POST tenant.updated → 200 OK',
    description: 'https://hooks.slack.com/services/T04VEXA/...',
    time: '27m ago',
    tone: 'success' as const,
    badge: '84ms',
    meta: 'evt_01JFX81B · attempt 1/3'
  },
  {
    id: 'dl_3',
    title: 'POST invoice.overdue → 503 Retry Scheduled',
    description: 'https://api.nusantararetail.co.id/webhooks/vexa',
    time: '2h ago',
    tone: 'warning' as const,
    badge: 'Retry 2/3',
    meta: 'evt_01JFX40C · backoff 30s'
  }
];

export const INITIAL_STORAGE_FILES: StorageFile[] = [
  {
    id: 'f-1',
    name: 'Faktur-Pajak-INV-2026-1101.pdf',
    folder: 'Invoices',
    kind: 'pdf',
    size: '412 KB',
    updatedAt: 'Nov 28, 2026',
    owner: 'Finance Bot',
    bucketPath: 's3://vexa-jakarta/invoices/2026-11/faktur-1101.pdf'
  },
  {
    id: 'f-2',
    name: 'vexa-brand-mark-dark.svg',
    folder: 'Brand Assets',
    kind: 'image',
    size: '28 KB',
    updatedAt: 'Nov 24, 2026',
    owner: 'Nadia Putri',
    bucketPath: 's3://vexa-jakarta/brand/vexa-brand-mark-dark.svg'
  },
  {
    id: 'f-3',
    name: 'q4-revenue-ledger.csv',
    folder: 'Exports',
    kind: 'csv',
    size: '1.84 MB',
    updatedAt: 'Nov 22, 2026',
    owner: 'Harry Pratama',
    bucketPath: 's3://vexa-jakarta/exports/q4-revenue-ledger.csv'
  },
  {
    id: 'f-4',
    name: 'enterprise-msa-nusantara.pdf',
    folder: 'Contracts',
    kind: 'pdf',
    size: '2.30 MB',
    updatedAt: 'Nov 19, 2026',
    owner: 'Legal Ops',
    bucketPath: 's3://vexa-jakarta/contracts/enterprise-msa.pdf'
  },
  {
    id: 'f-5',
    name: 'rls-policy-snapshot.json',
    folder: 'Exports',
    kind: 'json',
    size: '96 KB',
    updatedAt: 'Nov 18, 2026',
    owner: 'SysOps',
    bucketPath: 's3://vexa-jakarta/exports/rls-policy-snapshot.json'
  },
  {
    id: 'f-6',
    name: 'dashboard-hero-banner.png',
    folder: 'Brand Assets',
    kind: 'image',
    size: '845 KB',
    updatedAt: 'Nov 15, 2026',
    owner: 'Nadia Putri',
    bucketPath: 's3://vexa-jakarta/brand/dashboard-hero-banner.png'
  }
];
