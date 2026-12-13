import { defineConfig } from '@playwright/test';
import { loadWorkspaceEnv } from './scripts/workspace-env.mjs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

loadWorkspaceEnv();

const otpFile = join(tmpdir(), 'cardinal-e2e-otp.txt');
const seedBeforePreview = Boolean(process.env.DATABASE_URL) && process.env.E2E_SEED === '1';
const previewCommand = seedBeforePreview
	? 'pnpm run db:push:ci && node scripts/with-workspace.mjs node --import tsx src/lib/server/db/seed.ts && pnpm run build && pnpm run preview'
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
		timeout: seedBeforePreview ? 300_000 : 120_000,
		env: webServerEnv
	},
	testMatch: ['**/*.e2e.{ts,js}', 'e2e/**/*.spec.ts'],
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { trace: 'on-first-retry' }
});
