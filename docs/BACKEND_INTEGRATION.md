# Backend Integration Guide (`vexaClient`)

Vexa ships with a dual-mode SDK (`src/sdk/client.ts` & `src/sdk/instance.ts`):
- **Mock mode** (default when `VITE_API_BASE_URL` is empty): runs completely offline with realistic in-memory datasets.
- **Live mode** (when `VITE_API_BASE_URL` is set): sends typed `fetch` requests with automatic auth headers, tenant headers, CSRF cookies, timeouts, and HTTP 422 validation parsing.

---

## 1. Switch from Mock Mode to Live API

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your backend base URL:

```env
VITE_API_BASE_URL=https://api.example.com
```

Reload the dev server — `vexaClient.mode` automatically switches from `'mock'` to `'live'`.

---

## 2. Customizing Prefixes & Auth (REST / Laravel / Go / Node)

Edit `src/sdk/instance.ts` to match your backend conventions:

```ts
import { createVexaClient } from './client';

export const vexaClient = createVexaClient({
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  apiPrefix: '/api/v1',          // Default: '/api'
  authPrefix: '/auth',           // Use '' for Laravel Fortify root '/login'
  credentials: 'include',        // Send cookies for Sanctum / session auth
  getToken: () => localStorage.getItem('vexa_token'),
  getTenantId: () => localStorage.getItem('vexa_tenant_id'),
  onUnauthorized: () => {
    localStorage.removeItem('vexa_token');
    window.location.href = '/auth/login';
  }
});
```

### Cookie / CSRF Session Auth (e.g. Laravel Sanctum)

```ts
await vexaClient.auth.csrf('/sanctum/csrf-cookie');
await vexaClient.auth.login({ email, password });
```

---

## 3. Calling Your Own Domain Endpoints

Use `vexaClient.request()` for any custom endpoint — it inherits `apiPrefix`, bearer/cookie auth, tenant headers, and typed error handling:

```ts
import { vexaClient } from '@/sdk/instance';
import { VexaValidationError } from '@/sdk';

interface Order {
  id: string;
  total: number;
  status: 'draft' | 'paid';
}

// GET /api/v1/orders?status=paid
const { data } = await vexaClient.request<Order[]>('/orders', {
  query: { status: 'paid' }
});

// POST /api/v1/orders with HTTP 422 validation error mapping
try {
  await vexaClient.request<Order>('/orders', {
    method: 'POST',
    body: { customerId: 'cus_1', items: [] }
  });
} catch (err) {
  if (err instanceof VexaValidationError) {
    // Matches standard { message, errors: { field: ['...'] } } HTTP 422 JSON
    fieldErrors.value = err.errors;
  }
}
```

---

## 4. Expected HTTP 422 Validation Shape

`VexaValidationError` automatically parses standard REST validation payloads:

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email has already been taken."],
    "password": ["Must be at least 8 characters."]
  }
}
```

Pass `fieldErrors.email?.[0]` directly into `<VInput :error="fieldErrors.email?.[0]" />`.

---

## 5. RBAC Permissions (`src/sdk/ability.ts`)

Hydrate permissions from your `/me` or `/auth/session` response so sidebar links, route guards, and buttons react automatically:

```ts
import { setAbilityPermissions } from '@/composables/useAbility';

// Example response from GET /api/me
setAbilityPermissions(['users:read', 'users:write', 'invoices:read']);
```
