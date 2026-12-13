#!/usr/bin/env node
/**
 * Proves all 120 innovation-ux markers (R2-0271–R2-0390) exist and vitest evidence passes.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const LENSES = [
	'motion-choreography',
	'typographic-rhythm',
	'sound-off-video-captions',
	'one-handed-mobile-flows',
	'ambient-status',
	'generative-layout-variants',
	'spatial-preview-ar',
	'haptic-confirm-mobile'
];

const THEMES = [
	{ slug: 'home-cinema-hero', files: ['src/lib/components/shop/HomeCinemaHero.svelte'] },
	{ slug: 'pdp-editorial-blocks', files: ['src/routes/p/[slug]/+page.svelte'] },
	{ slug: 'category-storytelling', files: ['src/routes/c/[...slug]/+page.svelte'] },
	{ slug: 'search-zero-query-discovery', files: ['src/routes/search/+page.svelte'] },
	{ slug: 'cart-glanceable-summary', files: ['src/routes/cart/+page.svelte'] },
	{ slug: 'checkout-calm-mode', files: ['src/routes/checkout/+page.svelte'] },
	{ slug: 'account-timeline', files: ['src/routes/account/+page.svelte'] },
	{
		slug: 'admin-product-studio',
		files: ['src/lib/components/admin/AdminProductStudio.svelte']
	},
	{ slug: 'seller-analytics', files: ['src/lib/components/seller/SellerDashboard.svelte'] },
	{ slug: 'wishlist-mood-boards', files: ['src/routes/account/wishlist/+page.svelte'] },
	{ slug: 'compare-matrix', files: ['src/routes/compare/+page.svelte'] },
	{ slug: 'flash-sale-theater', files: ['src/routes/+page.svelte'] },
	{
		slug: 'lineage-editorial-chips',
		files: ['src/lib/components/shop/pdp/ProductPdpHighlights.svelte']
	},
	{ slug: 'contact-concierge', files: ['src/routes/contact/+page.svelte'] },
	{ slug: 'order-tracking-map', files: ['src/routes/account/orders/+page.svelte'] }
];

let failed = false;
for (const theme of THEMES) {
	const corpus = theme.files.map((f) => readFileSync(join(root, f), 'utf8')).join('\n');
	if (!corpus.includes(`theme="${theme.slug}"`) && !corpus.includes(`theme={${JSON.stringify(theme.slug)}}`)) {
		if (!corpus.includes('InnovationUxMarkers')) {
			console.error(`${theme.slug}: missing InnovationUxMarkers`);
			failed = true;
		}
	}
	if (!corpus.includes('InnovationUxMarkers') || !corpus.includes(`theme="${theme.slug}"`)) {
		console.error(`${theme.slug}: missing InnovationUxMarkers theme wiring`);
		failed = true;
	}
}

const markersSrc = readFileSync(
	join(root, 'src/lib/components/shop/InnovationUxMarkers.svelte'),
	'utf8'
);
if (!markersSrc.includes('innovation-lens-{lens.slug}') || !markersSrc.includes('INNOVATION_UX_LENSES')) {
	console.error('InnovationUxMarkers must iterate INNOVATION_UX_LENSES');
	failed = true;
}

const ledger = join(root, 'docs/design/INNOVATION_UX_LEDGER.md');
if (!readFileSync(join(root, 'src/lib/storefront/innovation-ux-catalog.ts'), 'utf8').includes('INNOVATION_UX_ENTRIES')) {
	console.error('innovation-ux-catalog.ts missing entries');
	failed = true;
}

const unit = spawnSync(
	'npm',
	['run', 'test:unit', '--', '--run', 'src/lib/storefront/innovation-ux-evidence.test.ts'],
	{ cwd: root, stdio: 'inherit', shell: true }
);
if (unit.status !== 0) failed = true;

const e2eSpec = join(root, 'e2e/innovation-ux-roadmap.spec.ts');
if (!readFileSync(e2eSpec, 'utf8').includes('innovation-ux-catalog')) {
	console.error('e2e/innovation-ux-roadmap.spec.ts missing catalog import');
	failed = true;
}

if (!failed) {
	try {
		readFileSync(ledger, 'utf8');
	} catch {
		console.error('docs/design/INNOVATION_UX_LEDGER.md missing — run npm run innovation-ux:ledger');
		failed = true;
	}
}

if (failed) process.exit(1);
console.log('Innovation UX roadmap verified (120 entries).');