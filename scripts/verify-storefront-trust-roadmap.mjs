#!/usr/bin/env node
/**
 * Proves marketplace trust markers exist for buyer-facing surfaces (Roadmap 2).
 * Slice 1: /s/[slug] → R2-0111…R2-0120.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Ten trust decathlon slugs (order matches roadmap-2-extensions marketplaceTrust). */
const TRUST_CHECKS = [
	{ slug: 'verification-badge', attr: 'data-marketplace-trust' },
	{ slug: 'fulfillment-sla', attr: 'data-marketplace-trust' },
	{ slug: 'split-cart-clarity', attr: 'data-marketplace-trust' },
	{ slug: 'dispute-timeline', attr: 'data-marketplace-trust' },
	{ slug: 'fee-breakdown', attr: 'data-marketplace-trust' },
	{ slug: 'moderation-keyboard', attr: 'data-marketplace-trust-na' },
	{ slug: 'org-invite-defaults', attr: 'data-marketplace-trust-na' },
	{ slug: 'seller-pause', attr: 'data-marketplace-trust' },
	{ slug: 'take-rate-history', attr: 'data-marketplace-trust' },
	{ slug: 'review-syndication-rules', attr: 'data-marketplace-trust' }
];

const surfaces = [
	{
		id: 'R2-0111',
		route: '/s/[slug]',
		files: [
			'src/routes/s/[slug]/+page.svelte',
			'src/routes/s/[slug]/+page.server.ts',
			'src/lib/components/shop/SellerStorefrontTrust.svelte',
			'src/lib/domain/marketplace-storefront-trust.ts'
		]
	}
];

let failed = false;
for (const surface of surfaces) {
	const corpus = surface.files.map((f) => readFileSync(join(root, f), 'utf8')).join('\n');
	for (const check of TRUST_CHECKS) {
		const needle = `${check.attr}="${check.slug}"`;
		if (!corpus.includes(needle)) {
			console.error(`${surface.route} (${surface.id}…): missing ${check.slug}`);
			failed = true;
		}
	}
	if (!/buildStorefrontTrustSnapshot/.test(corpus)) {
		console.error(`${surface.route}: missing trust snapshot builder on load`);
		failed = true;
	}
}

if (failed) process.exit(1);
console.log(`Storefront trust verified for ${surfaces.length} surface(s).`);