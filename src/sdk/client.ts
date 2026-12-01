import { DEFAULT_PRIMARY_COLOR } from '../utils/theme';
import {
  INITIAL_USERS,
  INITIAL_INVOICES,
  INITIAL_KANBAN,
  INITIAL_ROLES,
  INITIAL_AUDIT_LOGS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_HEALTH_PROBES,
  INITIAL_FAILED_JOBS,
  INITIAL_API_TOKENS,
  INITIAL_WEBHOOKS,
  type UserRecord,
  type InvoiceRecord,
  type RoleDefinition,
  type AuditLogEntry,
  type FeatureFlagItem,
  type HealthProbeItem,
  type QueueStatsSummary,
  type FailedQueueJob,
  type ApiTokenItem,
  type WebhookEndpointItem
} from '@/data';
import {
  VexaValidationError,
  type ApiSingleResponse,
  type AuthUser,
  type GlobalSearchHit,
  type PaginatedResponse,
  type TenantContext,
  type ValidationErrorResponse
} from './types';
import { DEFAULT_TENANT_CONTEXT } from './tenant';

export interface VexaClientOptions {
  baseUrl?: string;
  /** Prefix for REST resource endpoints (default: '/api', e.g. '/api/v1' for versioned REST/Laravel APIs). */
  apiPrefix?: string;
  /** Prefix for auth endpoints (default: '/auth'; set to '' for Laravel Fortify root '/login' or '/api' for Sanctum API routes). */
  authPrefix?: string;
  /** Default request timeout in milliseconds (default: 15000). Set 0 to disable. */
  timeoutMs?: number;
  getTenant?: () => TenantContext;
  getToken?: () => string | null;
  getLocale?: () => string;
  /** Optional global handler invoked on 401/403/503 responses in live mode (e.g. redirect to /auth/login or /errors/*). */
  onHttpError?: (status: number, message: string, path: string) => void;
}

export interface ListUsersParams {
  page?: number;
  per_page?: number;
  search?: string;
  role?: string;
  status?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  role: UserRecord['role'];
  plan: UserRecord['plan'];
  status?: UserRecord['status'];
  country?: string;
}

// In-memory mock store so CRUD feels real in mock/demo mode
let mockUsers: UserRecord[] = INITIAL_USERS.map((u) => ({ ...u }));
const mockRoles: RoleDefinition[] = INITIAL_ROLES.map((r) => ({
  ...r,
  permissions: r.permissions.map((p) => ({ ...p }))
}));
const mockAuditLogs: AuditLogEntry[] = INITIAL_AUDIT_LOGS.map((a) => ({ ...a }));
const mockFeatures: FeatureFlagItem[] = INITIAL_FEATURE_FLAGS.map((f) => ({ ...f }));
let mockFailedJobs: FailedQueueJob[] = INITIAL_FAILED_JOBS.map((j) => ({ ...j }));
let mockApiTokens: ApiTokenItem[] = INITIAL_API_TOKENS.map((t) => ({ ...t }));
let mockWebhooks: WebhookEndpointItem[] = INITIAL_WEBHOOKS.map((w) => ({ ...w }));

export const LOCALE_STORAGE_KEY = 'vexa-locale-v1';

export function loadLocale(): 'id' | 'en' {
  if (typeof window === 'undefined') return 'id';
  const v = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  return v === 'en' ? 'en' : 'id';
}

export function saveLocale(locale: 'id' | 'en'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function normalizeAuthUser(raw: Record<string, unknown>): AuthUser {
  const roles = Array.isArray(raw.roles) ? (raw.roles as string[]) : [];
  const permissions = Array.isArray(raw.permissions) ? raw.permissions.map((p) => String(p)) : undefined;
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    role: typeof raw.role === 'string' && raw.role ? raw.role : (roles[0] ?? 'Admin'),
    permissions
  };
}

function normalizePrefix(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

export function createVexaClient(options: VexaClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? '').replace(/\/+$/, '');
  const apiPrefix = normalizePrefix(options.apiPrefix, '/api');
  const authPrefix = normalizePrefix(options.authPrefix, '/auth');
  const timeoutMs = options.timeoutMs ?? 15_000;
  const mode: 'live' | 'mock' = baseUrl ? 'live' : 'mock';

  const getHeaders = (method = 'GET'): Record<string, string> => {
    const tenant = options.getTenant ? options.getTenant() : DEFAULT_TENANT_CONTEXT;
    const locale = options.getLocale ? options.getLocale() : loadLocale();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Accept-Language': locale,
      'Content-Type': 'application/json',
      'X-Tenant-ID': tenant.tenantId,
      'X-Location-ID': tenant.locationId
    };
    const token = options.getToken ? options.getToken() : null;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const upper = method.toUpperCase();
    if (upper === 'POST' || upper === 'PUT' || upper === 'PATCH' || upper === 'DELETE') {
      const csrfToken = readCookie('_csrf_token') ?? readCookie('XSRF-TOKEN');
      if (csrfToken) {
        headers['X-CSRF-Token'] = csrfToken;
      }
      const xsrf = readCookie('XSRF-TOKEN');
      if (xsrf) {
        headers['X-XSRF-TOKEN'] = xsrf;
      }
    }
    return headers;
  };

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const method = init.method ?? 'GET';
    const signal =
      init.signal ??
      (timeoutMs > 0 && typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(timeoutMs)
        : undefined);
    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      signal,
      credentials: 'include',
      headers: {
        ...getHeaders(method),
        ...(init.headers as Record<string, string> | undefined)
      }
    });

    if (res.status === 422) {
      const body = (await res.json().catch(() => ({
        message: 'Validation failed',
        errors: {}
      }))) as ValidationErrorResponse & { detail?: string };
      throw new VexaValidationError(
        body.message || body.detail || 'Validation failed',
        body.errors || {},
        422
      );
    }

    if (!res.ok) {
      const rawText = await res.text().catch(() => res.statusText);
      let cleanMessage = rawText || `HTTP ${res.status}`;
      try {
        const parsed = JSON.parse(rawText) as {
          detail?: string;
          error?: string;
          message?: string;
          title?: string;
        };
        cleanMessage = parsed.detail || parsed.error || parsed.message || parsed.title || cleanMessage;
      } catch {
        // non-JSON body; keep rawText
      }
      if (res.status === 401 && typeof window !== 'undefined') {
        window.localStorage.removeItem('vexa-auth-token');
      }
      if (res.status === 401 || res.status === 403 || res.status === 503) {
        options.onHttpError?.(res.status, cleanMessage, path);
      }
      throw new VexaValidationError(cleanMessage, {}, res.status);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  const resolveApiPath = (path: string): string => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    return apiPrefix && !clean.startsWith(`${apiPrefix}/`) && clean !== apiPrefix
      ? `${apiPrefix}${clean}`
      : clean;
  };

  return {
    mode,
    baseUrl,
    apiPrefix,
    authPrefix,
    getHeaders,

    /** Generic REST helper for custom domain endpoints (auto-applies apiPrefix, auth, tenant RLS, locale, CSRF, timeout, & error interceptors). */
    http: {
      get: <T>(path: string, init?: RequestInit) =>
        request<T>(resolveApiPath(path), { ...init, method: 'GET' }),
      post: <T>(path: string, body?: unknown, init?: RequestInit) =>
        request<T>(resolveApiPath(path), {
          ...init,
          method: 'POST',
          body: body === undefined ? undefined : JSON.stringify(body)
        }),
      put: <T>(path: string, body?: unknown, init?: RequestInit) =>
        request<T>(resolveApiPath(path), {
          ...init,
          method: 'PUT',
          body: body === undefined ? undefined : JSON.stringify(body)
        }),
      patch: <T>(path: string, body?: unknown, init?: RequestInit) =>
        request<T>(resolveApiPath(path), {
          ...init,
          method: 'PATCH',
          body: body === undefined ? undefined : JSON.stringify(body)
        }),
      delete: <T = void>(path: string, init?: RequestInit) =>
        request<T>(resolveApiPath(path), { ...init, method: 'DELETE' })
    },

    auth: {
      /** Fetch CSRF cookie before SPA session login (e.g. Laravel Sanctum `/sanctum/csrf-cookie`). */
      async csrfCookie(path = '/sanctum/csrf-cookie'): Promise<void> {
        if (mode !== 'live') return;
        await fetch(`${baseUrl}${path}`, { credentials: 'include' });
      },

      async login(
        email: string,
        password: string,
        rememberMe = false
      ): Promise<ApiSingleResponse<{ user: AuthUser; token?: string }>> {
        if (mode === 'live') {
          const raw = await request<Record<string, unknown>>(`${authPrefix}/login`, {
            method: 'POST',
            body: JSON.stringify({ email, password, remember_me: rememberMe, remember: rememberMe })
          });
          // Support both standard `{ token, user }` and enveloped `{ data: { token, user } }`
          const inner = (raw.data && typeof raw.data === 'object' ? raw.data : raw) as Record<
            string,
            unknown
          >;
          const userObj = (inner.user && typeof inner.user === 'object' ? inner.user : inner) as Record<
            string,
            unknown
          >;
          const token = typeof inner.token === 'string' ? inner.token : undefined;
          return {
            data: {
              user: normalizeAuthUser(userObj),
              token
            }
          };
        }
        const errors: Record<string, string[]> = {};
        if (!email.includes('@')) errors.email = ['Format email tidak valid.'];
        if (password.length < 4) errors.password = ['Password minimal 4 karakter.'];
        if (Object.keys(errors).length > 0) {
          throw new VexaValidationError('Validasi login gagal.', errors, 422);
        }
        return {
          data: {
            user: { id: 'u_admin', name: 'Harry', email, role: 'Admin', permissions: ['*'] },
            token: 'mock-vexa-session-token'
          }
        };
      },

      async me(): Promise<ApiSingleResponse<AuthUser>> {
        if (mode === 'live') {
          const raw = await request<Record<string, unknown>>(`${authPrefix}/me`);
          const inner = (raw.data && typeof raw.data === 'object' ? raw.data : raw) as Record<
            string,
            unknown
          >;
          return { data: normalizeAuthUser(inner) };
        }
        return {
          data: { id: 'u_admin', name: 'Harry', email: 'harry@vexa.dev', role: 'Admin', permissions: ['*'] }
        };
      },

      async logout(): Promise<void> {
        if (mode === 'live') await request(`${authPrefix}/logout`, { method: 'POST' });
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('vexa-auth-token');
        }
      },

      async forgotPassword(email: string): Promise<void> {
        if (mode === 'live') {
          await request(`${authPrefix}/forgot-password`, {
            method: 'POST',
            body: JSON.stringify({ email })
          });
        }
      },

      async resetPassword(payload: {
        token: string;
        email: string;
        password: string;
        password_confirmation: string;
      }): Promise<void> {
        if (mode === 'live') {
          await request(`${authPrefix}/reset-password`, {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          return;
        }
        const errors: Record<string, string[]> = {};
        if (payload.password.length < 8) {
          errors.password = ['Password minimal 8 karakter.'];
        }
        if (payload.password !== payload.password_confirmation) {
          errors.password_confirmation = ['Konfirmasi password tidak cocok.'];
        }
        if (Object.keys(errors).length > 0) {
          throw new VexaValidationError('Validasi reset password gagal.', errors, 422);
        }
      },

      async verifyTwoFactor(payload: {
        code?: string;
        recovery_code?: string;
      }): Promise<ApiSingleResponse<{ verified: boolean }>> {
        if (mode === 'live') {
          return request(`${authPrefix}/two-factor-challenge`, {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }
        const code = (payload.code ?? '').trim();
        const recovery = (payload.recovery_code ?? '').trim();
        if (!recovery && !/^\d{6}$/.test(code)) {
          throw new VexaValidationError(
            'Kode OTP TOTP harus 6 digit angka.',
            { code: ['Masukkan 6 digit angka dari aplikasi Authenticator.'] },
            422
          );
        }
        if (code === '000000') {
          throw new VexaValidationError(
            'Kode TOTP tidak valid atau kedaluwarsa.',
            { code: ['Kode OTP salah.'] },
            422
          );
        }
        return { data: { verified: true } };
      }
    },

    users: {
      async list(params: ListUsersParams = {}): Promise<PaginatedResponse<UserRecord>> {
        const page = params.page ?? 1;
        const perPage = params.per_page ?? 20;

        if (mode === 'live') {
          const qs = new URLSearchParams();
          qs.set('page', String(page));
          qs.set('per_page', String(perPage));
          if (params.search) qs.set('search', params.search);
          if (params.role && params.role !== 'All') {
            qs.set('role', params.role);
            qs.set('filter[role]', params.role);
          }
          if (params.status && params.status !== 'All') {
            qs.set('status', params.status);
            qs.set('filter[status]', params.status);
          }
          return request(`${apiPrefix}/users?${qs.toString()}`);
        }

        const q = (params.search ?? '').trim().toLowerCase();
        const filtered = mockUsers.filter((u) => {
          const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
          const matchRole = !params.role || params.role === 'All' || u.role === params.role;
          const matchStatus = !params.status || params.status === 'All' || u.status === params.status;
          return matchQ && matchRole && matchStatus;
        });

        const total = filtered.length;
        const last_page = Math.max(1, Math.ceil(total / perPage));
        const start = (page - 1) * perPage;
        return {
          data: filtered.slice(start, start + perPage),
          meta: { current_page: page, per_page: perPage, total, last_page }
        };
      },

      async create(payload: CreateUserPayload): Promise<ApiSingleResponse<UserRecord>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/users`, {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        }

        const errors: Record<string, string[]> = {};
        if (!payload.name.trim()) errors.name = ['Nama lengkap wajib diisi.'];
        if (!payload.email.includes('@')) errors.email = ['Email tidak valid.'];
        if (mockUsers.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
          errors.email = ['Email sudah terdaftar di tenant ini.'];
        }
        if (Object.keys(errors).length > 0) {
          throw new VexaValidationError('Validasi user gagal.', errors, 422);
        }

        const initials = payload.name
          .trim()
          .split(/\s+/)
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2);

        const created: UserRecord = {
          id: `u-${Date.now()}`,
          name: payload.name.trim(),
          username: `@${payload.name.toLowerCase().replace(/\s+/g, '')}`,
          email: payload.email.trim(),
          role: payload.role,
          plan: payload.plan,
          billing: 'Auto Debit',
          status: payload.status ?? 'Active',
          avatarBg: DEFAULT_PRIMARY_COLOR,
          initials,
          country: payload.country ?? 'Indonesia',
          joinedAt: new Date().toISOString().slice(0, 10)
        };
        mockUsers = [created, ...mockUsers];
        return { data: created };
      },

      async remove(id: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/users/${id}`, { method: 'DELETE' });
          return;
        }
        mockUsers = mockUsers.filter((u) => u.id !== id);
      }
    },

    invoices: {
      async list(
        params: { search?: string; status?: string } = {}
      ): Promise<PaginatedResponse<InvoiceRecord>> {
        if (mode === 'live') {
          const qs = new URLSearchParams();
          if (params.search) qs.set('search', params.search);
          if (params.status && params.status !== 'All') qs.set('status', params.status);
          return request(`${apiPrefix}/invoices?${qs.toString()}`);
        }
        const q = (params.search ?? '').toLowerCase();
        const filtered = INITIAL_INVOICES.filter((inv) => {
          const matchQ = !q || inv.id.toLowerCase().includes(q) || inv.client.toLowerCase().includes(q);
          const matchS = !params.status || params.status === 'All' || inv.status === params.status;
          return matchQ && matchS;
        });
        return {
          data: filtered,
          meta: { current_page: 1, per_page: 50, total: filtered.length, last_page: 1 }
        };
      }
    },

    search: {
      async query(q: string): Promise<ApiSingleResponse<GlobalSearchHit[]>> {
        const term = q.trim();
        if (!term) return { data: [] };
        if (mode === 'live') {
          return request(`${apiPrefix}/search?q=${encodeURIComponent(term)}`);
        }
        const lower = term.toLowerCase();
        const hits: GlobalSearchHit[] = [];
        for (const u of mockUsers) {
          if (u.name.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower)) {
            hits.push({
              type: 'user',
              id: u.id,
              title: u.name,
              subtitle: `${u.role} · ${u.email}`,
              to: '/apps/users'
            });
          }
        }
        for (const inv of INITIAL_INVOICES) {
          if (inv.id.toLowerCase().includes(lower) || inv.client.toLowerCase().includes(lower)) {
            hits.push({
              type: 'invoice',
              id: inv.id,
              title: `${inv.id} — ${inv.client}`,
              subtitle: `$${inv.total.toLocaleString()} · ${inv.status}`,
              to: '/apps/invoice'
            });
          }
        }
        for (const col of INITIAL_KANBAN) {
          for (const task of col.tasks) {
            if (task.title.toLowerCase().includes(lower)) {
              hits.push({
                type: 'kanban',
                id: task.id,
                title: task.title,
                subtitle: `${col.title} · ${task.tag}`,
                to: '/apps/kanban'
              });
            }
          }
        }
        return { data: hits.slice(0, 8) };
      }
    },

    realtime: {
      subscribeNotifications(onMessage: (payload: unknown) => void): () => void {
        if (mode !== 'live' || typeof EventSource === 'undefined') return () => {};
        const tenant = options.getTenant ? options.getTenant() : DEFAULT_TENANT_CONTEXT;
        const qs = new URLSearchParams({
          tenant_id: tenant.tenantId,
          location_id: tenant.locationId
        });
        const es = new EventSource(`${baseUrl}${apiPrefix}/notifications/stream?${qs.toString()}`, {
          withCredentials: true
        });
        es.onmessage = (ev) => {
          try {
            onMessage(JSON.parse(ev.data));
          } catch {
            onMessage(ev.data);
          }
        };
        return () => es.close();
      },

      connectChat(
        roomId: string,
        onMessage: (payload: unknown) => void
      ): { send: (data: unknown) => void; close: () => void } {
        if (mode !== 'live' || typeof WebSocket === 'undefined') {
          return { send: () => {}, close: () => {} };
        }
        const tenant = options.getTenant ? options.getTenant() : DEFAULT_TENANT_CONTEXT;
        const qs = new URLSearchParams({
          tenant_id: tenant.tenantId,
          location_id: tenant.locationId
        });
        const wsUrl = `${baseUrl.replace(/^http/, 'ws')}/ws/chat/${encodeURIComponent(roomId)}?${qs.toString()}`;
        const ws = new WebSocket(wsUrl);
        ws.onmessage = (ev) => {
          try {
            onMessage(JSON.parse(ev.data));
          } catch {
            onMessage(ev.data);
          }
        };
        return {
          send: (data: unknown) => {
            if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
          },
          close: () => ws.close()
        };
      }
    },

    roles: {
      async list(): Promise<ApiSingleResponse<RoleDefinition[]>> {
        if (mode === 'live') return request(`${apiPrefix}/roles`);
        return { data: mockRoles.map((r) => ({ ...r, permissions: r.permissions.map((p) => ({ ...p })) })) };
      },

      async togglePermission(
        roleId: string,
        moduleName: string,
        perm: 'view' | 'create' | 'edit' | 'delete'
      ): Promise<ApiSingleResponse<RoleDefinition>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/roles/${encodeURIComponent(roleId)}/permissions`, {
            method: 'PATCH',
            body: JSON.stringify({ module: moduleName, permission: perm })
          });
        }
        const role = mockRoles.find((r) => r.id === roleId);
        if (!role) throw new VexaValidationError('Role not found', {}, 404);
        const target = role.permissions.find((p) => p.module === moduleName);
        if (target) target[perm] = !target[perm];
        return { data: { ...role, permissions: role.permissions.map((p) => ({ ...p })) } };
      }
    },

    auditLogs: {
      async list(
        params: { search?: string; action?: string } = {}
      ): Promise<PaginatedResponse<AuditLogEntry>> {
        if (mode === 'live') {
          const qs = new URLSearchParams();
          if (params.search) qs.set('search', params.search);
          if (params.action && params.action !== 'All') {
            qs.set('action', params.action);
            qs.set('filter[action]', params.action);
          }
          return request(`${apiPrefix}/audit-logs?${qs.toString()}`);
        }
        const q = (params.search ?? '').trim().toLowerCase();
        const filtered = mockAuditLogs.filter((log) => {
          const matchQ =
            !q ||
            log.actor.toLowerCase().includes(q) ||
            log.model.toLowerCase().includes(q) ||
            log.recordId.toLowerCase().includes(q);
          const matchA = !params.action || params.action === 'All' || log.action === params.action;
          return matchQ && matchA;
        });
        return {
          data: filtered,
          meta: { current_page: 1, per_page: 50, total: filtered.length, last_page: 1 }
        };
      }
    },

    features: {
      async list(): Promise<ApiSingleResponse<FeatureFlagItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/features`);
        return { data: mockFeatures.map((f) => ({ ...f })) };
      },

      async update(
        key: string,
        patch: { enabled?: boolean; rolloutPct?: number }
      ): Promise<ApiSingleResponse<FeatureFlagItem>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/features/${encodeURIComponent(key)}`, {
            method: 'PATCH',
            body: JSON.stringify(patch)
          });
        }
        const found = mockFeatures.find((f) => f.key === key);
        if (!found) throw new VexaValidationError('Feature flag not found', {}, 404);
        if (typeof patch.enabled === 'boolean') found.enabled = patch.enabled;
        if (typeof patch.rolloutPct === 'number') {
          found.rolloutPct = Math.max(0, Math.min(100, Math.round(patch.rolloutPct)));
        }
        found.updatedAt = 'Just now';
        return { data: { ...found } };
      }
    },

    system: {
      async health(): Promise<
        ApiSingleResponse<{ status: 'pass' | 'warn' | 'fail'; probes: HealthProbeItem[] }>
      > {
        if (mode === 'live') return request(`${apiPrefix}/system/health`);
        const hasFail = mockFailedJobs.length > 5;
        return {
          data: {
            status: hasFail ? 'warn' : 'pass',
            probes: INITIAL_HEALTH_PROBES.map((p) => ({ ...p }))
          }
        };
      },

      async queueStats(): Promise<ApiSingleResponse<QueueStatsSummary>> {
        if (mode === 'live') return request(`${apiPrefix}/system/queues/stats`);
        return {
          data: {
            pending: 14,
            inFlight: 3,
            completedToday: 1284,
            failed: mockFailedJobs.length,
            workersActive: 4,
            drainTimeoutSecs: 30
          }
        };
      },

      async failedJobs(): Promise<ApiSingleResponse<FailedQueueJob[]>> {
        if (mode === 'live') return request(`${apiPrefix}/system/queues/failed`);
        return { data: mockFailedJobs.map((j) => ({ ...j })) };
      },

      async retryFailedJob(idOrAll: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/system/queues/retry/${encodeURIComponent(idOrAll)}`, {
            method: 'POST'
          });
          return;
        }
        if (idOrAll === 'all') {
          mockFailedJobs = [];
        } else {
          mockFailedJobs = mockFailedJobs.filter((j) => j.id !== idOrAll);
        }
      },

      async flushFailedJobs(): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/system/queues/failed`, { method: 'DELETE' });
          return;
        }
        mockFailedJobs = [];
      }
    },

    tokens: {
      async list(): Promise<ApiSingleResponse<ApiTokenItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/tokens`);
        return { data: mockApiTokens.map((t) => ({ ...t })) };
      },

      async create(
        name: string,
        scopes: string[]
      ): Promise<ApiSingleResponse<{ item: ApiTokenItem; plainTextToken: string }>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/tokens`, {
            method: 'POST',
            body: JSON.stringify({ name, scopes })
          });
        }
        if (!name.trim()) {
          throw new VexaValidationError(
            'Nama token wajib diisi.',
            { name: ['Nama token wajib diisi.'] },
            422
          );
        }
        const suffix = Math.random().toString(36).slice(2, 10);
        const plainTextToken = `sya_live_${suffix}${Math.random().toString(36).slice(2, 12)}`;
        const item: ApiTokenItem = {
          id: `tok-${Date.now()}`,
          name: name.trim(),
          prefix: `${plainTextToken.slice(0, 12)}...${plainTextToken.slice(-4)}`,
          scopes,
          lastUsedAt: 'Never',
          createdAt: new Date().toISOString().slice(0, 10)
        };
        mockApiTokens = [item, ...mockApiTokens];
        return { data: { item, plainTextToken } };
      },

      async revoke(id: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/tokens/${encodeURIComponent(id)}`, { method: 'DELETE' });
          return;
        }
        mockApiTokens = mockApiTokens.filter((t) => t.id !== id);
      },

      async listWebhooks(): Promise<ApiSingleResponse<WebhookEndpointItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/webhooks`);
        return { data: mockWebhooks.map((w) => ({ ...w })) };
      },

      async createWebhook(url: string, events: string[]): Promise<ApiSingleResponse<WebhookEndpointItem>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/webhooks`, {
            method: 'POST',
            body: JSON.stringify({ url, events })
          });
        }
        if (!url.startsWith('https://') && !url.startsWith('http://')) {
          throw new VexaValidationError(
            'URL webhook tidak valid.',
            { url: ['Gunakan URL https:// atau http://'] },
            422
          );
        }
        const created: WebhookEndpointItem = {
          id: `wh-${Date.now()}`,
          url: url.trim(),
          events,
          secretPreview: `whsec_${Math.random().toString(36).slice(2, 6)}...${Math.random().toString(36).slice(2, 6)}`,
          active: true
        };
        mockWebhooks = [created, ...mockWebhooks];
        return { data: created };
      },

      async removeWebhook(id: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/webhooks/${encodeURIComponent(id)}`, { method: 'DELETE' });
          return;
        }
        mockWebhooks = mockWebhooks.filter((w) => w.id !== id);
      }
    },

    storage: {
      async presignAndUpload(
        file: File,
        onProgress?: (pct: number) => void
      ): Promise<{ url: string; path: string }> {
        if (mode === 'live') {
          const presign = await request<
            ApiSingleResponse<{ upload_url: string; public_url: string; path: string }>
          >(`${apiPrefix}/storage/presign-upload`, {
            method: 'POST',
            body: JSON.stringify({
              filename: file.name,
              content_type: file.type || 'application/octet-stream',
              size: file.size
            })
          });
          onProgress?.(35);
          const putRes = await fetch(presign.data.upload_url, {
            method: 'PUT',
            headers: { 'Content-Type': file.type || 'application/octet-stream' },
            body: file
          });
          if (!putRes.ok) throw new Error(`Upload PUT failed (${putRes.status})`);
          onProgress?.(100);
          return { url: presign.data.public_url, path: presign.data.path };
        }
        for (const pct of [25, 60, 100]) {
          await new Promise((r) => setTimeout(r, 120));
          onProgress?.(pct);
        }
        return { url: URL.createObjectURL(file), path: `uploads/${file.name}` };
      }
    }
  };
}
