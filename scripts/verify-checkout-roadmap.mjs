#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const unit = spawnSync(
	'npm',
	[
		'run',
		'test:unit',
		'--',
		'--run',
		'src/lib/domain/checkout-payment.test.ts',
		'src/lib/checkout/chk-journey-registry.test.ts',
		'src/lib/domain/currency-preference.test.ts'
	],
	{ cwd: root, stdio: 'inherit', shell: true }
);

if (unit.status !== 0) process.exit(1);
console.log('Checkout roadmap tests verified.');