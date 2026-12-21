import { expect, test } from '@playwright/test';

test.describe('Critical User Flows', () => {
  test('login honors safe internal ?redirect= and blocks open redirects', async ({ page }) => {
    await page.goto('/auth/login?redirect=/pages/settings', { waitUntil: 'domcontentloaded' });
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/pages\/settings$/);

    await page.goto('/auth/login?redirect=//evil.com', { waitUntil: 'domcontentloaded' });
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/dashboards\/analytics$/);
  });

  test('floating notched-border labels on /pages/settings are visible and float on focus', async ({
    page
  }) => {
    await page.goto('/pages/settings', { waitUntil: 'domcontentloaded' });
    const firstLabel = page.locator('.vexa-floating-label').first();
    await expect(firstLabel).toBeVisible();

    const firstInput = page.locator('input.vexa-input').first();
    await firstInput.focus();

    const { labelTop, inputTop } = await page.evaluate(() => {
      const input = document.querySelector('input.vexa-input');
      const label = document.querySelector('.vexa-floating-label');
      if (!input || !label) return { labelTop: 9999, inputTop: 0 };
      return {
        labelTop: label.getBoundingClientRect().top,
        inputTop: input.getBoundingClientRect().top
      };
    });

    expect(labelTop).toBeLessThanOrEqual(inputTop + 6);
  });

  test('theme toggle updates data-theme attribute and persists across reload', async ({ page }) => {
    await page.goto('/dashboards/analytics', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(document.documentElement.getAttribute('data-theme')));

    const initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const nextMode = initialTheme === 'dark' ? 'light' : 'dark';
    const nextLabel = nextMode === 'light' ? 'Light' : 'Dark';

    await page.locator('button[aria-label="Theme & Palette"]').click();
    await page.getByRole('button', { name: nextLabel, exact: true }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', nextMode);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', nextMode);
  });

  test('DataTable search on /ui/tables filters rows with zero console or page errors', async ({ page }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('ERR_NAME_NOT_RESOLVED') && !text.includes('ERR_INTERNET_DISCONNECTED')) {
          consoleErrors.push(text);
        }
      }
    });

    await page.goto('/ui/tables', { waitUntil: 'domcontentloaded' });
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible();
    const initialCount = await rows.count();
    expect(initialCount).toBeGreaterThan(1);

    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await expect(searchInput).toBeVisible();
    await searchInput.fill('zzz-no-such-member-xyz');
    await expect(rows).toHaveCount(1);

    await searchInput.fill('');
    await expect(rows).toHaveCount(initialCount);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('keyboard accessibility: Ctrl+K opens Command Palette, Escape closes it, skip link exists', async ({
    page
  }) => {
    await page.goto('/dashboards/analytics', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.vexa-skip-link')).toHaveCount(1);

    await page.keyboard.press('Control+k');
    const paletteInput = page.locator('input[placeholder*="Search"], input[placeholder*="Cari"]').first();
    await expect(paletteInput).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(paletteInput).toBeHidden();
  });
});
