import { readFileSync, existsSync, unlinkSync } from 'node:fs';
import type { APIRequestContext, Page } from '@playwright/test';

export function clearOtpHarnessFile(path: string) {
	if (existsSync(path)) unlinkSync(path);
}

export function latestOtpForEmail(path: string, email: string): string | null {
	if (!existsSync(path)) return null;
	const lines = readFileSync(path, 'utf8').trim().split('\n');
	for (let i = lines.length - 1; i >= 0; i--) {
		const [who, code] = lines[i].split(':');
		if (who?.toLowerCase() === email.toLowerCase() && code) return code.trim();
	}
	return null;
}

/** Email OTP sign-in for admin flows when E2E_HARNESS captures codes. */
export async function signInWithEmailOtp(
	page: Page,
	request: APIRequestContext,
	baseURL: string,
	email: string,
	otpFile: string
): Promise<void> {
	clearOtpHarnessFile(otpFile);
	await page.goto('/login');
	await page.getByLabel(/email/i).fill(email);
	await page.getByRole('button', { name: /send|code|otp/i }).first().click();
	await page.waitForTimeout(1500);
	const otp = latestOtpForEmail(otpFile, email);
	if (!otp) throw new Error(`No OTP captured for ${email}; set E2E_HARNESS=1 on preview server`);
	await page.getByLabel(/code|otp/i).fill(otp);
	await page.getByRole('button', { name: /verify|sign in|continue/i }).first().click();
	await page.waitForURL((url) => !url.pathname.startsWith('/login') || url.pathname === '/login/two-factor', {
		timeout: 15_000
	});
	if (page.url().includes('/login')) {
		const cookies = await request.storageState();
		void cookies;
		throw new Error('Sign-in did not leave login page');
	}
	void baseURL;
}