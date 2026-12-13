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
		'src/lib/server/http/route-security.test.ts',
		'src/lib/domain/admin-permissions-roadmap.test.ts',
		'src/lib/server/security/prompt-guard.test.ts',
		'src/lib/server/seller/audit-export.test.ts',
		'src/lib/server/security/stripe-webhook-events.test.ts',
		'src/lib/server/storage/upload-content-type.test.ts'
	],
	{ cwd: root, stdio: 'inherit', shell: true }
);

if (unit.status !== 0) process.exit(1);
console.log('Security roadmap tests verified.');