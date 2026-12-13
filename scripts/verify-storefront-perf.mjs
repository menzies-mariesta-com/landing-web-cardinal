#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

const perfChecks = manifest.PRF.checks.map((c) => c.slug);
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
	...walk(join(root, 'src/lib/perf')),
	...walk(join(root, 'src/routes')),
	join(root, 'src/hooks.server.ts'),
	join(root, 'src/app.html')
];

const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');

let failed = false;
for (const check of perfChecks) {
	if (!corpus.includes(`data-prf-feature="${check}"`) && !corpus.includes(`data-prf-check="${check}"`)) {
		console.error(`Missing storefront perf marker: ${check}`);
		failed = true;
	}
}

for (const path of storefrontRoutes) {
	if (path === '/') {
		if (!corpus.includes('data-prf-route="/"') && !corpus.includes('data-prf-route={route}')) {
			console.error('Missing perf route beacon: /');
			failed = true;
		}
		continue;
	}
	if (!corpus.includes(`data-prf-route="${path}"`) && !corpus.includes(`uxsRoute="${path}"`)) {
		console.error(`Missing perf route beacon: ${path}`);
		failed = true;
	}
}

if (!corpus.includes('data-prf-route=')) {
	console.error('Missing data-prf-route wiring (StorefrontPageShell / StorefrontPerfRoute)');
	failed = true;
}

if (!corpus.includes('storefrontHtmlCacheControl')) {
	console.error('Missing storefront cache policy hook');
	failed = true;
}

const unit = spawnSync(
	'pnpm',
	['exec', 'vitest', '--project', 'server', '--run', 'src/lib/perf/storefront-cache-policy.test.ts', 'src/lib/perf/storefront-seo.test.ts'],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('Storefront perf markers present for backlog PRF checks.');