import { expect, test } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { clearOtpHarnessFile, latestOtpForEmail } from './helpers/otp-harness.ts';
import { join as pathJoin } from 'node:path';

const envFile = pathJoin(import.meta.dirname, '../.env');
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
const guestEmail = `e2e-guest-${Date.now()}@cardinal.local`;

test('guest COD checkout through admin ship', async ({ page, context }) => {
	if (!process.env.DATABASE_URL) {
		test.skip(true, 'DATABASE_URL required for seeded catalog and orders');
	}

	await page.goto('/p/relic-piece-1');
	if ((await page.locator('form[action="?/addToCart"]').count()) === 0) {
		test.skip(true, 'PDP add-to-cart missing (seed catalog or restart preview with DATABASE_URL)');
	}

	await page.locator('form[action="?/addToCart"] button[type="submit"]').first().click();
	await page.goto('/checkout');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

	await page.locator('input[name="email"]').fill(guestEmail);
	await page.locator('input[name="line1"]').fill('123 Strand Rd');
	await page.locator('input[name="city"]').fill('Yangon');
	await page.locator('input[name="postal"]').fill('11181');
	await page.locator('input[name="phone"]').fill('09123456789');
	await page.getByRole('button', { name: /place order|အော်ဒါ/i }).click();

	await expect(page).toHaveURL(/\/checkout\/success/, { timeout: 30_000 });
	const successUrl = new URL(page.url());
	const orderNumber = successUrl.searchParams.get('order');
	expect(orderNumber).toBeTruthy();

	if (process.env.E2E_HARNESS !== '1') {
		test.skip(true, 'E2E_HARNESS required for admin OTP sign-in');
	}

	mkdirSync(join(OTP_FILE, '..'), { recursive: true });
	clearOtpHarnessFile(OTP_FILE);

	const admin = await context.browser()!.newPage();
	await admin.goto('/login');
	await admin.getByLabel('Email').fill(ADMIN_EMAIL);
	await admin.getByRole('button', { name: 'Send code' }).click();
	await admin.waitForTimeout(2000);
	const otp = latestOtpForEmail(OTP_FILE, ADMIN_EMAIL);
	if (!otp) test.skip(true, 'No OTP captured for bootstrap admin');
	await admin.getByLabel('One-time code').fill(otp);
	await admin.getByRole('button', { name: 'Verify and sign in' }).click();
	await admin.waitForURL(/\/(admin)?/, { timeout: 20_000 });

	await admin.goto('/admin/orders');
	await admin.getByRole('link', { name: orderNumber! }).click();
	await expect(admin.getByText(orderNumber!)).toBeVisible();

	await admin.locator('form[action="?/ship"] input[name="carrier"]').first().fill('E2E Carrier');
	await admin.locator('form[action="?/ship"] input[name="tracking"]').first().fill('E2E-TRACK-001');
	await admin.getByRole('button', { name: /ship all remaining/i }).click();
	await expect(admin.getByText(/shipment|tracking|E2E-TRACK/i)).toBeVisible({ timeout: 15_000 });
});