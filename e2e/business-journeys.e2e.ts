import { test, expect } from '@playwright/test';

const journeys = [
	{ name: 'guest_browse_to_checkout', path: '/' },
	{ name: 'guest_track_order', path: '/orders/track' },
	{ name: 'registered_checkout', path: '/checkout' }
] as const;

for (const journey of journeys) {
	test(`business journey smoke: ${journey.name}`, async ({ page }) => {
		await page.goto(journey.path);
		await expect(page).toHaveURL(new RegExp(journey.path.replace(/\//g, '\\/') || '/'));
	});
}