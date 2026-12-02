#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

const adminChecks = manifest.ADM.checks.map((c) => c.slug);
const adminRoutes = surfaces.adminRoutes.map((r) => r.path);

function walk(dir, out = []) {
	for (const ent of readdirSync(dir)) {
		const p = join(dir, ent);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (ent.endsWith('.svelte') || ent.endsWith('.ts')) out.push(p);
	}
	return out;
}

const sources = [
	...walk(join(root, 'src/lib/components/admin')),
	...walk(join(root, 'src/routes/admin')),
	...walk(join(root, 'src/lib/admin'))
].map((f) => readFileSync(f, 'utf8'));

const corpus = sources.join('\n');

let failed = false;
for (const check of adminChecks) {
	if (!corpus.includes(`data-adm-feature="${check}"`) && !corpus.includes(`data-adm-check="${check}"`)) {
		console.error(`Missing admin UX feature marker: ${check}`);
		failed = true;
	}
}

for (const path of adminRoutes) {
	if (!corpus.includes(`data-adm-route="${path}"`) && !corpus.includes(`'${path}'`) && !corpus.includes(`"${path}"`)) {
		console.error(`Missing admin UX route beacon: ${path}`);
		failed = true;
	}
}

const hasRouteBeacon = corpus.includes('data-adm-route=');
if (!hasRouteBeacon) {
	console.error('Missing data-adm-route attribute wiring (AdminUxShell)');
	failed = true;
}

if (failed) process.exit(1);
console.log('Admin UX markers present for backlog ADM checks.');