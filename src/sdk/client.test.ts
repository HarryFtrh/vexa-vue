import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVexaClient, VexaValidationError, DEFAULT_TENANT_CONTEXT } from './index';

describe('Vexa SDK (mock mode)', () => {
  it('initializes in mock mode when baseUrl is empty', () => {
    const client = createVexaClient({ baseUrl: '' });
    expect(client.mode).toBe('mock');
  });

  it('lists and creates users with standard pagination contract', async () => {
    const client = createVexaClient({
      baseUrl: '',
      getTenant: () => DEFAULT_TENANT_CONTEXT
    });

    const initial = await client.users.list({ per_page: 50 });
    expect(initial.data.length).toBeGreaterThan(0);
    expect(initial.meta.total).toBe(initial.data.length);

    const created = await client.users.create({
      name: 'Budi Santoso',
      email: 'budi@vexa.dev',
      role: 'Admin',
      plan: 'Enterprise',
      status: 'Active',
      country: 'Indonesia'
    });
    expect(created.data.name).toBe('Budi Santoso');
  });

  it('throws VexaValidationError (HTTP 422) on invalid user creation', async () => {
    const client = createVexaClient({ baseUrl: '' });

    await expect(
      client.users.create({
        name: '',
        email: 'invalid-email',
        role: 'Editor',
        plan: 'Team',
        status: 'Active',
        country: 'Indonesia'
      })
    ).rejects.toBeInstanceOf(VexaValidationError);
  });

  it('supports global Scout search queries', async () => {
    const client = createVexaClient({ baseUrl: '' });
    const hits = await client.search.query('a');
    expect(Array.isArray(hits.data)).toBe(true);
  });

  it('normalizes apiPrefix and authPrefix for REST, Laravel Fortify, or versioned APIs', () => {
    const restApi = createVexaClient({ baseUrl: 'http://localhost:8000/' });
    expect(restApi.baseUrl).toBe('http://localhost:8000');
    expect(restApi.apiPrefix).toBe('/api');
    expect(restApi.authPrefix).toBe('/auth');

    const laravel = createVexaClient({
      baseUrl: 'http://localhost:8000',
      apiPrefix: 'api/v1/',
      authPrefix: ''
    });
    expect(laravel.apiPrefix).toBe('/api/v1');
    expect(laravel.authPrefix).toBe('');
    expect(typeof laravel.http.get).toBe('function');
    expect(typeof laravel.http.post).toBe('function');
    expect(typeof laravel.http.put).toBe('function');
    expect(typeof laravel.http.patch).toBe('function');
    expect(typeof laravel.http.delete).toBe('function');
  });
});

describe('Vexa SDK (single-flight 401 token refresh)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('coalesces concurrent 401 responses into a single refreshToken call and retries both requests', async () => {
    let token = 'expired-token';
    const refreshToken = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      token = 'fresh-token';
      return token;
    });

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const headers = (init?.headers ?? {}) as Record<string, string>;
      const auth = headers.Authorization;
      const url = String(input);
      if (auth !== 'Bearer fresh-token') {
        return new Response(JSON.stringify({ message: 'Token expired' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      return new Response(JSON.stringify({ ok: true, url }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    });

    const client = createVexaClient({
      baseUrl: 'https://api.example.com',
      getToken: () => token,
      refreshToken
    });

    const [orders, invoices] = await Promise.all([
      client.http.get<{ ok: boolean; url: string }>('/orders'),
      client.http.get<{ ok: boolean; url: string }>('/invoices')
    ]);

    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledTimes(4);
    expect(orders.ok).toBe(true);
    expect(orders.url).toContain('/api/orders');
    expect(invoices.ok).toBe(true);
    expect(invoices.url).toContain('/api/invoices');
  });

  it('calls onHttpError(401) and rejects when refreshToken returns null', async () => {
    const refreshToken = vi.fn(async () => null);
    const onHttpError = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ message: 'Session expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    );

    const client = createVexaClient({
      baseUrl: 'https://api.example.com',
      getToken: () => 'expired-token',
      refreshToken,
      onHttpError
    });

    await expect(client.http.get('/orders')).rejects.toBeInstanceOf(VexaValidationError);
    expect(refreshToken).toHaveBeenCalledTimes(1);
    expect(onHttpError).toHaveBeenCalledWith(401, 'Session expired', '/api/orders');
  });
});
