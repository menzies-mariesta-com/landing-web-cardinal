import { test, expect } from '@playwright/test';

test.describe('membership pricing nav', () => {
	test('pricing dropdown links to consumer and seller pages', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Pricing' }).click();
		await expect(page.getByRole('link', { name: 'Consumer plans' })).toBeVisible();
		await page.getByRole('link', { name: 'Consumer plans' }).click();
		await expect(page).toHaveURL(/\/pricing$/);
		await expect(page.getByRole('heading', { name: /Member pricing/i })).toBeVisible();
	});
});