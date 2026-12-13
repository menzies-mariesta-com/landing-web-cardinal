#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const surfaces = JSON.parse(readFileSync(join(root, 'scripts/backlog-surfaces.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'scripts/checklists/manifest.json'), 'utf8'));

const i18nChecks = manifest.I18.checks.map((c) => c.slug);
const storefrontRoutes = surfaces.storefrontRoutes.map((r) => r.path);

const routeToPage = {
	'/': '+page.svelte',
	'/search': 'search/+page.svelte',
	'/cart': 'cart/+page.svelte',
	'/checkout': 'checkout/+page.svelte',
	'/checkout/success': 'checkout/success/+page.svelte',
	'/p/[slug]': 'p/[slug]/+page.svelte',
	'/c/[...slug]': 'c/[...slug]/+page.svelte',
	'/about': 'about/+page.svelte',
	'/contact': 'contact/+page.svelte',
	'/returns': 'returns/+page.svelte'
};

const routeToCopyModule = {
	'/': 'routes/home.ts',
	'/search': 'routes/search.ts',
	'/cart': 'routes/cart.ts',
	'/checkout': 'routes/checkout.ts',
	'/checkout/success': 'routes/checkout-success.ts',
	'/p/[slug]': 'routes/product.ts',
	'/c/[...slug]': 'routes/category.ts',
	'/about': 'routes/about.ts',
	'/contact': 'routes/contact.ts',
	'/returns': 'routes/returns.ts'
};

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
	...walk(join(root, 'src/lib/components/ui')),
	...walk(join(root, 'src/lib/i18n')),
	...walk(join(root, 'src/routes')),
	join(root, 'src/hooks.server.ts'),
	join(root, 'src/app.html'),
	join(root, 'src/lib/format.ts'),
	join(root, 'src/lib/currency/money.ts')
];

const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');

let failed = false;

for (const check of i18nChecks) {
	if (!corpus.includes(`data-i18n-check="${check}"`) && !corpus.includes(`data-i18n-feature="${check}"`) && !corpus.includes(`data-i18n-layout="${check}"`)) {
		console.error(`Missing storefront i18n marker: ${check}`);
		failed = true;
	}
}

for (const path of storefrontRoutes) {
	if (!corpus.includes(`data-i18n-route="${path}"`) && path !== '/') {
		if (!corpus.includes(`uxsRoute="${path}"`)) {
			console.error(`Missing i18n route beacon: ${path}`);
			failed = true;
		}
	}
	if (path === '/' && !corpus.includes('data-i18n-route="/"') && !corpus.includes('data-i18n-route={route}')) {
		console.error('Missing i18n route beacon: /');
		failed = true;
	}
}

for (const [route, copySuffix] of Object.entries(routeToCopyModule)) {
	const pageRel = routeToPage[route];
	const pagePath = join(root, 'src/routes', pageRel);
	const pageSrc = readFileSync(pagePath, 'utf8');
	if (!pageSrc.includes(`#lib/i18n/${copySuffix}`)) {
		console.error(`Route ${route} missing Paraglide copy module import (#lib/i18n/${copySuffix})`);
		failed = true;
	}
	if (!pageSrc.includes('#lib/paraglide/messages')) {
		console.error(`Route ${route} missing #lib/paraglide/messages usage`);
		failed = true;
	}
}

const en = JSON.parse(readFileSync(join(root, 'messages/en.json'), 'utf8'));
const my = JSON.parse(readFileSync(join(root, 'messages/my.json'), 'utf8'));
const enKeys = Object.keys(en).filter((k) => k !== '$schema').sort();
const myKeys = Object.keys(my).filter((k) => k !== '$schema').sort();
for (const key of enKeys) {
	if (!myKeys.includes(key)) {
		console.error(`Missing my translation: ${key}`);
		failed = true;
	}
}
for (const key of myKeys) {
	if (!enKeys.includes(key)) {
		console.error(`Extra my key without en: ${key}`);
		failed = true;
	}
}

const unit = spawnSync(
	'pnpm',
	['exec', 'vitest', '--project', 'server', '--run', 'src/lib/i18n/hreflang.test.ts', 'src/lib/i18n/locale-bcp47.test.ts'],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

if (failed) process.exit(1);
console.log('Storefront i18n markers and message parity verified.');