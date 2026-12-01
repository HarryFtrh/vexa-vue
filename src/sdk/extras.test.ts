import { describe, expect, it } from 'vitest';
import { buildCsvContent, buildExcelXml } from './export';
import { cachedQuery, invalidateCache } from './cache';
import { createUserSchema, loginSchema, resetPasswordSchema, validateWithZod } from './schemas';

describe('@vexa/sdk export utilities', () => {
  it('builds UTF-8 BOM CSV with proper quote escaping', () => {
    const csv = buildCsvContent(
      [{ name: 'Budi, "CEO"', role: 'Admin' }],
      [
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' }
      ]
    );
    expect(csv.startsWith('\uFEFFName,Role\r\n')).toBe(true);
    expect(csv).toContain('"Budi, ""CEO""",Admin');
  });

  it('builds valid SpreadsheetML Excel XML with typed cells', () => {
    const xml = buildExcelXml([{ item: 'Pro Plan & Tax', amount: 1200 }], 'Invoices', [
      { key: 'item', label: 'Item' },
      { key: 'amount', label: 'Amount' }
    ]);
    expect(xml).toContain('ss:Name="Invoices"');
    expect(xml).toContain('<Data ss:Type="String">Pro Plan &amp; Tax</Data>');
    expect(xml).toContain('<Data ss:Type="Number">1200</Data>');
  });
});

describe('@vexa/sdk SWR cache', () => {
  it('caches responses, deduplicates concurrent calls, and supports prefix invalidation', async () => {
    invalidateCache();
    let calls = 0;
    const fetcher = async () => {
      calls++;
      return { count: calls };
    };

    const [a, b] = await Promise.all([
      cachedQuery('users:page1', fetcher, 5_000),
      cachedQuery('users:page1', fetcher, 5_000)
    ]);
    expect(a.count).toBe(1);
    expect(b.count).toBe(1);
    expect(calls).toBe(1);

    const c = await cachedQuery('users:page1', fetcher, 5_000);
    expect(c.count).toBe(1);
    expect(calls).toBe(1);

    invalidateCache('users:');
    const d = await cachedQuery('users:page1', fetcher, 5_000);
    expect(d.count).toBe(2);
  });
});

describe('@vexa/sdk Zod validation schemas', () => {
  it('returns 422-compatible field errors on invalid input', () => {
    const bad = validateWithZod(loginSchema, { email: 'not-email', password: '12' });
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.errors.email?.length).toBeGreaterThan(0);
      expect(bad.errors.password?.length).toBeGreaterThan(0);
    }

    const mismatch = validateWithZod(resetPasswordSchema, {
      token: 'tok',
      email: 'a@b.com',
      password: 'password123',
      password_confirmation: 'different123'
    });
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) {
      expect(mismatch.errors.password_confirmation).toBeDefined();
    }

    const ok = validateWithZod(createUserSchema, {
      name: 'Raka Pratama',
      email: 'raka@vexa.dev',
      role: 'Admin',
      plan: 'Enterprise'
    });
    expect(ok.ok).toBe(true);
  });
});
