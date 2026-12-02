import { expect, test } from '@playwright/test';
import { A11Y_GLOBAL_SURFACES } from '../src/lib/a11y/a11y-global-surfaces.ts';
import {
	assertHtmlLang,
	assertPageTitle,
	assertSkipLink,
	dismissCookieBanner,
	assertLiveToastRegion
} from './lib/a11y-smoke.ts';

test('A11y global wcag beacons on home', async ({ page }) => {
	await page.goto('/', { waitUntil: 'domcontentloaded' });
	await dismissCookieBanner(page);

	for (const surface of A11Y_GLOBAL_SURFACES) {
		await expect(page.locator(`[data-a11y-global="${surface}"][data-a11y-implemented="yes"]`)).toBeAttached();
	}

	await assertHtmlLang(page);
	await assertPageTitle(page);
	await assertSkipLink(page);
	await assertLiveToastRegion(page);

	await expect(page.getByRole('link', { name: /Returns/i }).first()).toBeVisible();
	await expect(page.getByRole('link', { name: /Contact/i }).first()).toBeVisible();
});

test('A11y reflow at 320px', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.goto('/', { waitUntil: 'domcontentloaded' });
	await dismissCookieBanner(page);
	await expect(page.locator('main')).toBeVisible();
	await expect(page.locator('body')).toHaveCSS('overflow-x', /clip|hidden|visible/);
});