#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

const accountChecks = manifest.UXA.checks.map((c) => c.slug);
const authChecks = manifest['UXA-auth'].checks.map((c) => c.slug);

function walk(dir, out = []) {
	for (const ent of readdirSync(dir)) {
		const p = join(dir, ent);
		if (statSync(p).isDirectory()) walk(p, out);
		else if (ent.endsWith('.svelte') || ent.endsWith('.ts')) out.push(p);
	}
	return out;
}

const sources = [
	...walk(join(root, 'src/lib/components/account')),
	...walk(join(root, 'src/lib/components/auth')),
	...walk(join(root, 'src/routes/account')),
	...walk(join(root, 'src/routes/login')),
	...walk(join(root, 'src/routes/forgot-password')),
	...walk(join(root, 'src/routes/verify-email')),
	...walk(join(root, 'src/routes/logout')),
	...walk(join(root, 'src/routes/orders/track')),
	...walk(join(root, 'src/routes/invite'))
].map((f) => readFileSync(f, 'utf8'));

const corpus = sources.join('\n');

let failed = false;
for (const check of accountChecks) {
	if (!corpus.includes(`data-uxa-feature="${check}"`) && !corpus.includes(`data-uxa-check="${check}"`)) {
		console.error(`Missing account UX feature marker: ${check}`);
		failed = true;
	}
}
for (const check of authChecks) {
	if (!corpus.includes(`data-uxa-feature="${check}"`) && !corpus.includes(`data-uxa-check="${check}"`)) {
		console.error(`Missing auth UX feature marker: ${check}`);
		failed = true;
	}
}

const hasRouteBeacon = corpus.includes('data-uxa-route=');
if (!hasRouteBeacon) {
	console.error('Missing data-uxa-route attribute wiring (AccountUxShell or AuthFlowShell)');
	failed = true;
}

if (failed) process.exit(1);
console.log('Account UX markers present for backlog UXA checks.');