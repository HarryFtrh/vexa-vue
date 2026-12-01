import { describe, expect, it } from 'vitest';
import { createVexaClient, VexaValidationError, DEFAULT_TENANT_CONTEXT } from './index';

describe('@vexa/sdk (mock mode)', () => {
  it('initializes in mock mode when baseUrl is empty', () => {
    const client = createVexaClient({ baseUrl: '' });
    expect(client.mode).toBe('mock');
  });

  it('lists and creates users with Syathir pagination contract', async () => {
    const client = createVexaClient({
      baseUrl: '',
      getTenant: () => DEFAULT_TENANT_CONTEXT
    });

    const initial = await client.users.list({ per_page: 50 });
    expect(initial.data.length).toBeGreaterThan(0);
    expect(initial.meta.total).toBe(initial.data.length);

    const created = await client.users.create({
      name: 'Budi Santoso',
      email: 'budi@syathir.dev',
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

  it('normalizes apiPrefix and authPrefix for Syathir, Laravel Fortify, or versioned REST APIs', () => {
    const syathir = createVexaClient({ baseUrl: 'http://localhost:8000/' });
    expect(syathir.baseUrl).toBe('http://localhost:8000');
    expect(syathir.apiPrefix).toBe('/api');
    expect(syathir.authPrefix).toBe('/auth');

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
