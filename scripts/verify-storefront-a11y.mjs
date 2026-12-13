#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const a11y = JSON.parse(readFileSync(join(root, 'scripts/checklists/a11y-wcag.json'), 'utf8'));
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));

const routeChecks = a11y.routeChecks.map((c) => c.slug);
const globalSurfaces = a11y.globalStaticSurfaces ?? [];
const a11yRouteKeys = JSON.parse(
	readFileSync(join(root, 'scripts/checklists/a11y-wcag.json'), 'utf8')
).routeKeys ?? ['storefrontRoutes'];
const allA11yRoutes = [
	...new Set(
		a11yRouteKeys.flatMap((key) => (surfaces[key] ?? []).map((r) => (typeof r === 'string' ? r : r.path)))
	)
];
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
	...walk(join(root, 'src/lib/a11y')),
	...walk(join(root, 'src/lib/components/shop')),
	...walk(join(root, 'src/lib/components/ui')),
	...walk(join(root, 'src/lib/components/account')),
	...walk(join(root, 'src/lib/components/auth')),
	...walk(join(root, 'src/lib/components/admin')),
	...walk(join(root, 'src/lib/components/a11y')),
	...walk(join(root, 'src/routes')),
	join(root, 'e2e/storefront-a11y-smoke.e2e.ts'),
	join(root, 'e2e/storefront-a11y-global.e2e.ts'),
	join(root, 'e2e/lib/a11y-smoke.ts')
];

const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');
let failed = false;

for (const check of routeChecks) {
	if (!corpus.includes(`data-a11y-check="${check}"`) && !corpus.includes(`'${check}'`)) {
		console.error(`Missing a11y route marker: ${check}`);
		failed = true;
	}
}

const hasGlobalBeacons =
	corpus.includes('data-a11y-global=') &&
	corpus.includes('A11Y_GLOBAL_SURFACES') &&
	globalSurfaces.every((surface) => corpus.includes(surface));
if (!hasGlobalBeacons) {
	console.error('Missing a11y global beacon wiring (StorefrontA11yGlobals)');
	failed = true;
}

for (const path of allA11yRoutes) {
	if (path === '/') {
		if (
			!corpus.includes('data-a11y-route={route}') &&
			!corpus.includes('data-a11y-route={uxsRoute}')
		) {
			console.error('Missing a11y route beacon wiring for /');
			failed = true;
		}
		continue;
	}
	const listedInRegistry =
		corpus.includes(`'${path}'`) || corpus.includes(`"${path}"`);
	const wiredBeacon =
		corpus.includes(`data-a11y-route="${path}"`) ||
		corpus.includes('data-a11y-route={uxsRoute}') ||
		corpus.includes('data-a11y-route={a11yRoute}') ||
		corpus.includes('data-a11y-route={route}');
	if (!listedInRegistry || !wiredBeacon || !corpus.includes('A11yRouteShell')) {
		console.error(`Missing a11y route beacon: ${path}`);
		failed = true;
	}
}

if (!corpus.includes('skip-to-main')) {
	console.error('Missing skip link');
	failed = true;
}

const unit = spawnSync(
	'pnpm',
	['exec', 'vitest', '--project', 'server', '--run', 'src/lib/a11y/a11y-route-registry.test.ts'],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('Storefront a11y markers and unit tests verified.');