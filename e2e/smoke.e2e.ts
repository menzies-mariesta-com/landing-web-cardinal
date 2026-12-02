import { expect, test } from '@playwright/test';

test('home page loads', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('link', { name: /Cardinal/i }).first()).toBeVisible();
});

test('empty cart checkout redirects', async ({ page }) => {
	await page.goto('/checkout');
	await expect(page).toHaveURL(/\/cart/);
});