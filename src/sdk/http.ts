import {
  VexaValidationError,
  type AuthUser,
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
  /** Optional single-flight silent token refresh handler invoked once on concurrent 401 responses. */
  refreshToken?: () => Promise<string | null>;
  getLocale?: () => string;
  /** Optional global handler invoked on 401/403/503 responses in live mode (e.g. redirect to /auth/login or /errors/*). */
  onHttpError?: (status: number, message: string, path: string) => void;
}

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

export function readCookie(name: string): string | null {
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

export function normalizeAuthUser(raw: Record<string, unknown>): AuthUser {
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

export function normalizePrefix(value: string | undefined, fallback: string): string {
  if (value === undefined) return fallback;
  const trimmed = value.trim().replace(/^\/+|\/+$/g, '');
  return trimmed ? `/${trimmed}` : '';
}

export function createHttpTransport(options: VexaClientOptions = {}) {
  const baseUrl = (options.baseUrl ?? '').replace(/\/+$/, '');
  const apiPrefix = normalizePrefix(options.apiPrefix, '/api');
  const authPrefix = normalizePrefix(options.authPrefix, '/auth');
  const timeoutMs = options.timeoutMs ?? 15_000;
  const mode: 'live' | 'mock' = baseUrl ? 'live' : 'mock';
  let activeRefresh: Promise<string | null> | null = null;

  const isAuthRefreshPath = (path: string): boolean => {
    const refreshEndpoint = authPrefix ? `${authPrefix}/refresh` : '/refresh';
    return path === refreshEndpoint || path.endsWith('/refresh');
  };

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
      if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
      const xsrf = readCookie('XSRF-TOKEN');
      if (xsrf) headers['X-XSRF-TOKEN'] = xsrf;
    }
    return headers;
  };

  async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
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

    if (res.status === 401 && options.refreshToken && !retried && !isAuthRefreshPath(path)) {
      if (!activeRefresh) {
        activeRefresh = Promise.resolve()
          .then(() => options.refreshToken!())
          .catch(() => null)
          .finally(() => {
            activeRefresh = null;
          });
      }
      const newToken = await activeRefresh;
      if (newToken) {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('vexa-auth-token', newToken);
        }
        const retryHeaders: Record<string, string> = {
          ...(init.headers as Record<string, string> | undefined),
          Authorization: `Bearer ${newToken}`
        };
        return request<T>(path, { ...init, headers: retryHeaders }, true);
      }
    }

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

  const http = {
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
  };

  return { baseUrl, apiPrefix, authPrefix, mode, getHeaders, request, resolveApiPath, http };
}
