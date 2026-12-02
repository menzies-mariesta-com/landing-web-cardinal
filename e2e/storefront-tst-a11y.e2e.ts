import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { dismissCookieBanner, routeBeaconKey } from './lib/a11y-smoke.ts';

const STOREFRONT_TST_PATHS = [
	'/',
	'/search',
	'/cart',
	'/checkout',
	'/checkout/success',
	'/p/relic-piece-1',
	'/c/tech',
	'/about',
	'/contact',
	'/returns'
] as const;

for (const path of STOREFRONT_TST_PATHS) {
	test(`TST a11y-e2e ${path}`, async ({ page }) => {
		const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
		test.skip(res?.status() === 404, `Route unavailable: ${path}`);
		if (path === '/checkout' && !page.url().includes('/checkout')) {
			test.skip(true, 'Checkout requires cart lines — redirected away');
		}
		await dismissCookieBanner(page);
		await expect(page.locator(`[data-tst-route="${routeBeaconKey(path)}"]`)).toBeAttached();

		const results = await new AxeBuilder({ page })
			.disableRules(['color-contrast', 'link-in-text-block'])
			.analyze();
		const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
		expect(critical, JSON.stringify(critical, null, 2)).toHaveLength(0);
	});
}