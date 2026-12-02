import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const STORE_ROUTES = [
	{ path: '/', cache: /public/ },
	{ path: '/search', cache: /public/ },
	{ path: '/about', cache: /public/ },
	{ path: '/contact', cache: /public/ },
	{ path: '/returns', cache: /public/ },
	{ path: '/cart', cache: /no-store/ }
] as const;

for (const { path, cache } of STORE_ROUTES) {
	test(`PRF storefront ${path}: seo, cache, beacons`, async ({ page, request }) => {
		const res = await request.get(path);
		expect(res.status()).toBeLessThan(400);
		const cc = res.headers()['cache-control'] ?? '';
		expect(cc).toMatch(cache);

		await page.goto(path, { waitUntil: 'domcontentloaded' });
		await expect(page.locator(`[data-prf-route="${path}"]`)).toBeAttached();

		const title = await page.title();
		expect(title.length).toBeGreaterThan(3);
		const desc = page.locator('meta[name="description"]');
		await expect(desc).toHaveAttribute('content', /.+/);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /.+/);
	});

	test(`PRF a11y-axe ${path}`, async ({ page }) => {
		await page.goto(path, { waitUntil: 'networkidle' });
		const results = await new AxeBuilder({ page })
			.disableRules(['color-contrast'])
			.analyze();
		const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
		expect(critical, JSON.stringify(critical, null, 2)).toHaveLength(0);
	});
}

test('PRF prefetch hints on home', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('link[rel="prefetch"][href="/search"]')).toHaveCount(1);
});

test('PRF home LCP candidate', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('[data-lcp-candidate="true"]').first()).toBeVisible();
});