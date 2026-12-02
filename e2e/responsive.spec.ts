import { expect, test } from '@playwright/test';

const ROUTES = [
  '/dashboard',
  '/settings',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/two-factor',
  '/errors/403',
  '/errors/404',
  '/errors/503'
] as const;

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 }
] as const;

for (const vp of VIEWPORTS) {
  test(`all ${ROUTES.length} starter routes have zero horizontal overflow & zero errors on ${vp.name} (${vp.width}x${vp.height})`, async ({
    page
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: vp.width, height: vp.height });

    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    const overflowFailures: string[] = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('ERR_NAME_NOT_RESOLVED') && !text.includes('ERR_INTERNET_DISCONNECTED')) {
          consoleErrors.push(text);
        }
      }
    });

    for (const route of ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      if (route !== '/errors/404') {
        expect(response?.status(), `${route} HTTP status`).toBeLessThan(400);
      }

      await page.waitForFunction(() => (document.body.innerText || '').trim().length > 0, {
        timeout: 10_000
      });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));

      if (metrics.scrollWidth > metrics.innerWidth + 1) {
        overflowFailures.push(
          `${route} (${vp.name}): scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
        );
      }
    }

    expect(overflowFailures, `Horizontal overflow detected on ${vp.name}`).toEqual([]);
    expect(pageErrors, `Uncaught page errors on ${vp.name}`).toEqual([]);
    expect(consoleErrors, `Console errors on ${vp.name}`).toEqual([]);
  });
}

test('interactive core smoke: command palette on starter dashboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/dashboard', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => (document.body.innerText || '').trim().length > 0);

  await page.keyboard.press('Control+k');
  const dialogInput = page.locator('input[placeholder*="Search"], input[placeholder*="Cari"]').first();
  await expect(dialogInput).toBeVisible();
  await page.keyboard.press('Escape');
});
