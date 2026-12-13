#!/usr/bin/env node
/**
 * Proves seller-route UX decathlon markers exist per Roadmap 2 surface.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const surfaces = [
	{
		id: 'R2-0001',
		route: '/seller',
		files: ['src/routes/seller/+page.svelte', 'src/lib/components/seller/SellerDashboard.svelte'],
		skip: ['batch-undo', 'autosave-conflict']
	},
	{
		id: 'R2-0011',
		route: '/seller/onboarding',
		files: [
			'src/lib/components/seller/SellerOnboardingWorkspace.svelte',
			'src/routes/seller/onboarding/+page.server.ts'
		]
	},
	{
		id: 'R2-0021',
		route: '/seller/products',
		files: [
			'src/lib/components/seller/SellerProductsWorkspace.svelte',
			'src/routes/seller/products/+page.server.ts'
		]
	},
	{
		id: 'R2-0031',
		route: '/seller/orders',
		files: ['src/routes/seller/orders/+page.svelte', 'src/routes/seller/orders/+page.server.ts']
	},
	{
		id: 'R2-0041',
		route: '/seller/orders/[id]',
		files: [
			'src/routes/seller/orders/[id]/+page.svelte',
			'src/routes/seller/orders/[id]/+page.server.ts'
		]
	},
	{
		id: 'R2-0051',
		route: '/seller/payouts',
		files: ['src/routes/seller/payouts/+page.svelte', 'src/routes/seller/payouts/+page.server.ts'],
		skip: ['batch-undo', 'autosave-conflict']
	},
	{
		id: 'R2-0061',
		route: '/seller/disputes',
		files: ['src/routes/seller/disputes/+page.svelte', 'src/routes/seller/disputes/+page.server.ts']
	},
	{
		id: 'R2-0071',
		route: '/seller/team',
		files: ['src/routes/seller/team/+page.svelte', 'src/routes/seller/team/+page.server.ts']
	},
	{
		id: 'R2-0081',
		route: '/seller/settings',
		files: ['src/routes/seller/settings/+page.svelte', 'src/routes/seller/settings/+page.server.ts']
	},
	{
		id: 'R2-0091',
		route: '/sell',
		files: ['src/routes/sell/+page.svelte', 'src/routes/sell/+page.server.ts'],
		skip: ['batch-undo', 'autosave-conflict', 'org-context', 'payouts-degrade']
	},
	{
		id: 'R2-0101',
		route: '/account/partnership',
		files: ['src/routes/account/partnership/+page.svelte', 'src/routes/account/partnership/+page.server.ts'],
		skip: ['batch-undo', 'org-context']
	}
];

const required = [
	{ slug: 'health-score', test: (t) => /health\.(score|summary)/.test(t) || /sellerHealthScore/.test(t) },
	{ slug: 'skeleton', test: (t) => /aria-busy/.test(t) && /animate-pulse/.test(t) },
	{ slug: 'payouts-degrade', test: (t) => /ledgerReachable|payoutsReachable|Payout data is temporarily/.test(t) },
	{ slug: 'mobile-thumb', test: (t) => /min-h-11/.test(t) && /sm:hidden|fixed bottom/.test(t) },
	{ slug: 'export-csv', test: (t) => /exportCsv|Export CSV/.test(t) },
	{ slug: 'org-context', test: (t) => /shopQuery|hrefWithShop|\?shop=/.test(t) },
	{ slug: 'batch-undo', test: (t) => /undo|Undo/.test(t) },
	{ slug: 'autosave-conflict', test: (t) => /autosave|conflict|Conflict|conflictBanner/.test(t) },
	{ slug: 'empty-state', test: (t) => /border-dashed|empty\?\.title|Empty state/i.test(t) || /empty\./.test(t) }
];

const layout = readFileSync(join(root, 'src/routes/seller/+layout.svelte'), 'utf8');
if (!layout.includes('SellerKeyboardHelp')) {
	console.error('Missing SellerKeyboardHelp in seller layout (keyboard cheat sheet)');
	process.exit(1);
}

const sharedShell = readFileSync(join(root, 'src/lib/components/seller/SellerUxShell.svelte'), 'utf8');

let failed = false;
for (const surface of surfaces) {
	const corpus = [sharedShell, ...surface.files.map((f) => readFileSync(join(root, f), 'utf8'))].join('\n');
	const skip = new Set(surface.skip ?? []);
	for (const check of required) {
		if (skip.has(check.slug)) continue;
		if (!check.test(corpus)) {
			console.error(`${surface.route} (${surface.id}…): missing ${check.slug}`);
			failed = true;
		}
	}
}

if (failed) process.exit(1);
console.log(`Seller roadmap UX verified for ${surfaces.length} surfaces.`);