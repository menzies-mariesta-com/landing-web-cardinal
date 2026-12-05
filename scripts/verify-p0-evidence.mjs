#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

let failed = false;

const hooks = readFileSync(join(root, 'src/hooks.server.ts'), 'utf8');
if (!hooks.includes("pathname.startsWith('/demo')")) {
	console.error('Production demo route guard missing in hooks');
	failed = true;
}

if (!existsSync(join(root, 'src/lib/server/rate-limit.ts'))) {
	console.error('Missing in-memory rate limit module');
	failed = true;
}

if (!existsSync(join(root, 'src/lib/server/auth/otp-delivery.ts'))) {
	console.error('Missing OTP delivery module');
	failed = true;
}

if (!existsSync(join(root, '.github/workflows/ci.yml'))) {
	console.error('Missing GitHub Actions workflow');
	failed = true;
} else {
	const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
	if (!ci.includes('npm run check')) {
		console.error('CI workflow missing npm run check');
		failed = true;
	}
}

if (!existsSync(join(root, 'e2e/cod-checkout.spec.ts'))) {
	console.error('Missing cod-checkout e2e spec');
	failed = true;
}

const unit = spawnSync(
	'npm',
	[
		'run',
		'test:unit',
		'--',
		'--run',
		'src/lib/domain/checkout-payment.test.ts',
		'src/lib/server/http/route-security.test.ts',
		'src/lib/domain/currency-preference.test.ts'
	],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('P0 evidence verified.');