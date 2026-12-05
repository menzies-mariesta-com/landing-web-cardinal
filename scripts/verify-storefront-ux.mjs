#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));

const uxsChecks = manifest.UXS.checks.map((c) => c.slug);
const homeChecks = manifest.HOME.checks.map((c) => c.slug);

function walk(dir, out = []) {
	for (const ent of readdirSync(dir)) {
		const p = join(dir, ent);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (ent.endsWith('.svelte') || ent.endsWith('.ts')) out.push(p);
	}
	return out;
}

const corpus = [
	...walk(join(root, 'src/lib/components/shop')),
	...walk(join(root, 'src/lib/storefront')),
	...walk(join(root, 'src/routes')),
	...walk(join(root, 'src/lib/components/a11y'))
]
	.map((f) => readFileSync(f, 'utf8'))
	.join('\n');

let failed = false;
for (const check of uxsChecks) {
	if (
		!corpus.includes(`data-uxs-check="${check}"`) &&
		!corpus.includes(`data-uxs-check={check}`) &&
		!corpus.includes(`data-uxs-check="${check}"`)
	) {
		console.error(`Missing UXS marker: ${check}`);
		failed = true;
	}
}
for (const check of homeChecks) {
	if (
		!corpus.includes(`data-home-ux-check="${check}"`) &&
		!corpus.includes('data-home-ux-check={check}')
	) {
		console.error(`Missing HOME UX marker: ${check}`);
		failed = true;
	}
}
if (!corpus.includes('data-uxs-route=')) {
	console.error('Missing data-uxs-route wiring');
	failed = true;
}

for (const path of surfaces.storefrontRoutes.map((r) => r.path)) {
	if (path === '/') continue;
	if (!corpus.includes(`data-uxs-route="${path}"`) && !corpus.includes('data-uxs-route={uxsRoute}')) {
		console.error(`Missing UXS route beacon: ${path}`);
		failed = true;
	}
}

if (failed) process.exit(1);
console.log('Storefront UX markers verified.');