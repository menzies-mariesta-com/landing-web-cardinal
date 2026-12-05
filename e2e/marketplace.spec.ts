import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { signInWithEmailOtp } from './helpers/otp-harness.ts';

const envFile = join(import.meta.dirname, '../.env');
if (existsSync(envFile)) {
	for (const line of readFileSync(envFile, 'utf8').split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq < 0) continue;
		const key = trimmed.slice(0, eq);
		const value = trimmed.slice(eq + 1).replace(/^"|"$/g, '');
		process.env[key] ??= value;
	}
}

const OTP_FILE = process.env.E2E_OTP_FILE ?? join(tmpdir(), 'cardinal-e2e-otp.txt');
const ADMIN_EMAIL = process.env.BOOTSTRAP_ADMIN_EMAIL ?? 'e2e-admin@cardinal.local';

test('marketplace apply, approve, list, and buy', async ({ page, context }) => {
	if (!process.env.DATABASE_URL) {
		test.skip(true, 'DATABASE_URL required');
	}
	if (process.env.E2E_HARNESS !== '1') {
		test.skip(true, 'E2E_HARNESS=1 required for OTP sign-in');
	}

	mkdirSync(join(OTP_FILE, '..'), { recursive: true });

	const stamp = Date.now();
	const sellerEmail = `e2e-seller-${stamp}@cardinal.local`;
	const businessName = `E2E Shop ${stamp}`;
	const productSlug = `e2e-mp-${stamp}`;
	const sku = `E2E-SKU-${stamp}`;
	const guestEmail = `e2e-mp-guest-${stamp}@cardinal.local`;

	await signInWithEmailOtp(page, page.request, '', sellerEmail, OTP_FILE);

	await page.goto('/account/partnership');
	await page.locator('input[name="businessName"]').fill(businessName);
	await page.getByRole('button', { name: 'Save draft' }).click();
	await expect(page.getByText('Draft saved')).toBeVisible({ timeout: 10_000 });
	await page.getByRole('button', { name: 'Submit application' }).click();
	await expect(page.getByText(/submitted for review/i)).toBeVisible({ timeout: 10_000 });

	const admin = await context.browser()!.newPage();
	await signInWithEmailOtp(admin, admin.request, '', ADMIN_EMAIL, OTP_FILE);
	await admin.goto('/admin/partnership');
	const appRow = admin.locator('li', { hasText: businessName });
	await expect(appRow).toBeVisible({ timeout: 15_000 });
	await appRow.getByRole('button', { name: 'Approve' }).click();
	await expect(appRow.getByText(/approved/i)).toBeVisible({ timeout: 15_000 });

	await page.goto('/account/partnership');
	await page.getByRole('button', { name: 'Create your shop' }).click();
	await page.waitForURL(/\/seller\/onboarding/, { timeout: 15_000 });
	await page.locator('input[name="displayName"]').fill(businessName);
	await page.locator('input[name="slug"]').fill(`e2e-shop-${stamp}`);
	await page.getByRole('button', { name: /open seller dashboard/i }).click();
	await page.waitForURL(/\/seller/, { timeout: 15_000 });

	await page.goto('/seller/products');
	await page.locator('input[name="title"]').fill(`E2E listing ${stamp}`);
	await page.locator('input[name="slug"]').fill(productSlug);
	await page.locator('input[name="sku"]').fill(sku);
	await page.locator('input[name="price"]').fill('19.99');
	await page.locator('input[name="stock"]').fill('5');
	await page.getByRole('button', { name: 'Create product' }).click();
	await expect(page.getByRole('link', { name: new RegExp(`E2E listing ${stamp}`) })).toBeVisible({
		timeout: 15_000
	});

	await admin.goto('/admin/moderation');
	const modRow = admin.locator('li', { hasText: productSlug });
	await expect(modRow).toBeVisible({ timeout: 15_000 });
	await modRow.getByRole('button', { name: 'Approve' }).click();
	await expect(modRow).toHaveCount(0, { timeout: 15_000 });

	await page.goto(`/p/${productSlug}`);
	await expect(page.locator('form[action="?/addToCart"]')).toBeVisible({ timeout: 15_000 });
	await page.locator('form[action="?/addToCart"] button[type="submit"]').first().click();

	await page.goto('/checkout');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await page.locator('input[name="email"]').fill(guestEmail);
	await page.locator('input[name="line1"]').fill('45 Merchant Rd');
	await page.locator('input[name="city"]').fill('Yangon');
	await page.locator('input[name="postal"]').fill('11181');
	await page.locator('input[name="phone"]').fill('09988776655');
	await page.getByRole('button', { name: /place order|အော်ဒါ/i }).click();
	await expect(page).toHaveURL(/\/checkout\/success/, { timeout: 30_000 });
});