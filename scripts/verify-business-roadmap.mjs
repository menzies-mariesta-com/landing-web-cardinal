#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));

let failed = false;

for (const slug of surfaces.journeys ?? []) {
	const runbook = join(root, 'docs/runbooks/journeys', `${slug}.md`);
	const spec = join(root, 'src/lib/business/journey-specs', `${slug}.ts`);
	if (!existsSync(runbook)) {
		console.error(`Missing runbook: ${runbook}`);
		failed = true;
	}
	if (!existsSync(spec)) {
		console.error(`Missing journey spec: ${spec}`);
		failed = true;
	}
}

for (const cap of surfaces.businessCapabilities ?? []) {
	const evidencePath = join(root, 'src/lib/domain/business-capabilities.ts');
	const corpus = readFileSync(evidencePath, 'utf8');
	if (!corpus.includes(cap.slug)) {
		console.error(`Capability not registered: ${cap.slug}`);
		failed = true;
	}
}

const unit = spawnSync('pnpm', ['exec', 'vitest', '--project', 'server', '--run', 'src/lib/domain/currency-preference.test.ts', 'src/lib/business/journey-integration.test.ts', 'src/lib/domain/business-capabilities.test.ts', 'src/lib/domain/order-status-behavior.test.ts'], {
	cwd: root,
	stdio: 'inherit',
	shell: true
});
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('Business roadmap artifacts verified.');