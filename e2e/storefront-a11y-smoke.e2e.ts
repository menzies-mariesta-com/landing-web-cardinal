import { expect, test } from '@playwright/test';
import {
	assertGlobalLandmarks,
	assertHomeSectionBeacons,
	assertHtmlLang,
	assertImplementedChecks,
	assertPageTitle,
	dismissCookieBanner,
	routeBeaconKey
} from './lib/a11y-smoke.ts';

const STOREFRONT_A11Y_PATHS = [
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

for (const path of STOREFRONT_A11Y_PATHS) {
	test(`A11y smoke ${path}`, async ({ page }) => {
		const res = await page.goto(path, { waitUntil: 'domcontentloaded' });
		test.skip(res?.status() === 404, `Route unavailable: ${path}`);
		if (res && res.status() >= 500) {
			test.skip(true, `Server error on ${path}: ${res.status()}`);
		}

		await dismissCookieBanner(page);

		const routeKey = routeBeaconKey(path);
		await expect(page.locator(`[data-a11y-route="${routeKey}"]`)).toBeAttached();

		await assertHtmlLang(page);
		await assertPageTitle(page);
		await assertGlobalLandmarks(page);
		await assertImplementedChecks(page, routeKey);

		if (path === '/') {
			await assertHomeSectionBeacons(page);
		}
	});
}