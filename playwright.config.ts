import { defineConfig } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const envPath = join(import.meta.dirname, '.env');
if (existsSync(envPath)) {
	for (const line of readFileSync(envPath, 'utf8').split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq < 0) continue;
		const key = trimmed.slice(0, eq);
		if (
			process.env.E2E_SEED !== '1' &&
			(key === 'DATABASE_URL' || key === 'DATABASE_URL_UNPOOLED')
		) {
			continue;
		}
		const value = trimmed.slice(eq + 1).replace(/^"|"$/g, '');
		if (process.env[key] === undefined) process.env[key] = value;
	}
}

const otpFile = join(tmpdir(), 'cardinal-e2e-otp.txt');
const seedBeforePreview = Boolean(process.env.DATABASE_URL) && process.env.E2E_SEED === '1';
const previewCommand = seedBeforePreview
	? 'pnpm run db:push:ci && node --env-file=.env --import tsx src/lib/server/db/seed.ts && pnpm run build && pnpm run preview'
	: 'pnpm run build && pnpm run preview';

const webServerEnv = {
	...process.env,
	E2E_HARNESS: seedBeforePreview ? '1' : '0',
	E2E_OTP_FILE: otpFile,
	BOOTSTRAP_ADMIN_EMAIL: process.env.BOOTSTRAP_ADMIN_EMAIL ?? 'e2e-admin@cardinal.local'
};

export default defineConfig({
	webServer: {
		command: previewCommand,
		port: 4173,
		reuseExistingServer: !process.env.CI,
		env: webServerEnv
	},
	testMatch: ['**/*.e2e.{ts,js}', 'e2e/**/*.spec.ts'],
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { trace: 'on-first-retry' }
});
