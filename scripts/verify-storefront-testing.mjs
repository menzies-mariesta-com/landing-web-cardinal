#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

const tstChecks = manifest.TST.checks
	.map((c) => c.slug)
	.filter((slug) => slug !== 'visual-reg');
const storefrontRoutes = surfaces.storefrontRoutes.map((r) => r.path);

function walk(dir, out = []) {
	for (const ent of readdirSync(dir)) {
		const p = join(dir, ent);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (ent.endsWith('.svelte') || ent.endsWith('.ts')) out.push(p);
	}
	return out;
}

const files = [
	...walk(join(root, 'src/lib/components/shop')),
	...walk(join(root, 'src/lib/testing')),
	...walk(join(root, 'src/routes')),
	join(root, 'e2e/storefront-tst-a11y.e2e.ts'),
	join(root, 'e2e/cod-checkout.spec.ts')
];

const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');

let failed = false;

for (const check of tstChecks) {
	if (!corpus.includes(`data-tst-check="${check}"`) && !corpus.includes(`TST ${check}`)) {
		console.error(`Missing storefront tst marker: ${check}`);
		failed = true;
	}
}

for (const path of storefrontRoutes) {
	if (!corpus.includes(`data-tst-route="${path}"`) && !corpus.includes('data-tst-route={uxsRoute}')) {
		console.error(`Missing tst route beacon: ${path}`);
		failed = true;
	}
}

const unit = spawnSync(
	'pnpm',
	[
		'exec',
		'vitest',
		'--project',
		'server',
		'--run',
		'src/lib/testing/storefront-load-logic.test.ts',
		'src/lib/testing/storefront-route-contracts.test.ts',
		'src/lib/testing/storefront-actions.test.ts'
	],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('Storefront testing markers and unit tests verified.');