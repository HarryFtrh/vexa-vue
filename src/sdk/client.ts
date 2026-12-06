import { DEFAULT_PRIMARY_COLOR } from '../utils/theme';
import {
  INITIAL_USERS,
  INITIAL_INVOICES,
  INITIAL_KANBAN,
  type UserRecord,
  type InvoiceRecord
} from '../data';
import {
  VexaValidationError,
  type ApiSingleResponse,
  type AuthUser,
  type GlobalSearchHit,
  type PaginatedResponse
} from './types';
import { DEFAULT_TENANT_CONTEXT } from './tenant';
import { createEnterpriseResources } from './enterprise';
import { createHttpTransport, normalizeAuthUser, type VexaClientOptions } from './http';

export { LOCALE_STORAGE_KEY, loadLocale, saveLocale, type VexaClientOptions } from './http';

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

export function createVexaClient(options: VexaClientOptions = {}) {
  const { baseUrl, apiPrefix, authPrefix, mode, getHeaders, request, http } = createHttpTransport(options);

  return {
    mode,
    baseUrl,
    apiPrefix,
    authPrefix,
    getHeaders,
    http,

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

    ...createEnterpriseResources({ mode, apiPrefix, request })
  };
}
