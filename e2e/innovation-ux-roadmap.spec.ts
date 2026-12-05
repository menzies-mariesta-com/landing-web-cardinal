import { expect, test } from '@playwright/test';
import {
	INNOVATION_UX_LENSES,
	INNOVATION_UX_THEMES,
	innovationUxMarker
} from '../src/lib/storefront/innovation-ux-catalog.ts';

const PUBLIC_THEMES = INNOVATION_UX_THEMES.filter(
	(t) =>
		!('requiresAuth' in t && t.requiresAuth) &&
		t.slug !== 'checkout-calm-mode'
);

for (const theme of PUBLIC_THEMES) {
	test(`innovation-ux e2e records lenses on ${theme.title}`, async ({ page }) => {
		await page.goto(theme.testPath);
		for (const lens of INNOVATION_UX_LENSES) {
			const marker = innovationUxMarker(theme.slug, lens.slug);
			await expect(page.locator(`[data-innovation-ux="${marker}"]`)).toHaveCount(1);
		}
	});
}