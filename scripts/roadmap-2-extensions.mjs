/**
 * Roadmap 2 extension catalog — visionary items beyond improvement-backlog.yaml.
 * Kept programmatic so the ledger stays regenerable (Build the Lever).
 */

const H = {
	now: 'now-2y',
	mid: '2-5y',
	platform: '5-10y',
	ecosystem: '10-20y',
	epoch: '20-30y'
};

/** @param {Set<string>} seenIds */
export function buildRoadmap2Extensions(seenIds, targetCount = 656) {
	/** @type {Array<Record<string, string>>} */
	const items = [];
	let seq = 1;

	function add(partial) {
		const id = partial.id ?? `R2-${String(seq++).padStart(4, '0')}`;
		if (seenIds.has(id)) throw new Error(`Duplicate roadmap2 id ${id}`);
		seenIds.add(id);
		items.push({
			source: 'roadmap2',
			effort: partial.effort ?? 'm',
			priority: partial.priority ?? 'P2',
			acceptance: partial.acceptance ?? `Verified: ${partial.title}`,
			...partial,
			id
		});
		if (items.length >= targetCount) return true;
		return false;
	}

	function expandRoutes(routes, checks, pillar, defaultHorizon, priority = 'P2') {
		for (const route of routes) {
			for (const check of checks) {
				if (
					add({
						pillar,
						horizon: check.horizon ?? defaultHorizon,
						priority: check.priority ?? priority,
						route: route.path,
						title: check.title
							? check.title.replace(/\{\{name\}\}/g, route.name)
							: `${route.name}: ${check}`
					})
				) {
					return;
				}
			}
		}
	}

	const sellerRoutes = [
		{ path: '/seller', name: 'Seller dashboard' },
		{ path: '/seller/onboarding', name: 'Seller onboarding' },
		{ path: '/seller/products', name: 'Seller products' },
		{ path: '/seller/orders', name: 'Seller orders' },
		{ path: '/seller/orders/[id]', name: 'Seller order detail' },
		{ path: '/seller/payouts', name: 'Seller payouts' },
		{ path: '/seller/disputes', name: 'Seller disputes' },
		{ path: '/seller/team', name: 'Seller team' },
		{ path: '/seller/settings', name: 'Seller settings' },
		{ path: '/sell', name: 'Seller plans landing' },
		{ path: '/account/partnership', name: 'Partnership application' }
	];

	const sellerUxChecks = [
		'one-glance health score with only actionable metrics',
		'empty state teaches the next single step',
		'skeleton layout matches shipped grid (zero CLS)',
		'mobile thumb-zone primary actions',
		'batch actions with undo toast',
		'inline edits autosave with conflict banner',
		'export CSV respects row-level permissions',
		'deep links preserve seller org context',
		'keyboard shortcuts cheat sheet overlay',
		'graceful degradation when payouts API is down'
	];

	expandRoutes(sellerRoutes, sellerUxChecks, 'marketplace', H.now, 'P1');

	const buyerMarketChecks = [
		{ path: '/s/[slug]', name: 'Seller storefront' },
		{ path: '/account/disputes', name: 'Buyer disputes' },
		{ path: '/admin/moderation', name: 'Admin moderation' },
		{ path: '/admin/organizations', name: 'Admin organizations' },
		{ path: '/admin/partnership', name: 'Admin partnership' },
		{ path: '/invite/org/[token]', name: 'Org invite accept' },
		{ path: '/pricing', name: 'Membership pricing' },
		{ path: '/account/membership', name: 'Account membership' }
	];

	const marketplaceTrust = [
		'seller verification badge with tap-to-prove provenance',
		'fulfillment SLA clock visible before purchase',
		'split-cart clarity when items ship from multiple sellers',
		'dispute timeline with evidence upload and redaction',
		'commission and fee breakdown in plain language',
		'moderation queue keyboard triage under 3s per item',
		'org invite expiry and role least-privilege defaults',
		'seller pause switch halts new orders without hiding history',
		'transparent take-rate history for sellers',
		'anti-gaming review syndication rules documented in UI'
	];

	expandRoutes(buyerMarketChecks, marketplaceTrust, 'marketplace', H.now, 'P1');

	const membershipRoutes = [
		{ path: '/pricing', name: 'Membership pricing' },
		{ path: '/account/membership', name: 'Membership hub' },
		{ path: '/admin/membership', name: 'Admin membership plans' },
		{ path: '/checkout', name: 'Checkout with member discount' },
		{ path: '/cart', name: 'Cart member savings preview' },
		{ path: '/p/[slug]', name: 'PDP member price' },
		{ path: '/account/orders', name: 'Orders member savings ledger' },
		{ path: '/', name: 'Home member value strip' }
	];

	const membershipChecks = [
		'plan comparison without dark patterns',
		'proration and renewal date in customer timezone',
		'pause membership without losing order history',
		'gift membership with recipient consent',
		'family pooling with spend caps per member',
		'Stripe portal deep link for payment method',
		'benefit unlock animation respects reduced motion',
		'Loyalty streak that survives currency switch',
		'Admin simulate plan change before publish',
		'Churn survey optional and off-session'
	];

	expandRoutes(membershipRoutes, membershipChecks, 'membership', H.now, 'P1');

	const innovationThemes = [
		'Home cinema hero',
		'PDP editorial blocks',
		'Category storytelling',
		'Search zero-query discovery',
		'Cart glanceable summary',
		'Checkout calm mode',
		'Account timeline',
		'Admin product studio',
		'Seller analytics',
		'Wishlist mood boards',
		'Compare matrix',
		'Flash sale theater',
		'Lineage editorial chips',
		'Contact concierge',
		'Order tracking map'
	];

	const innovationLenses = [
		{ lens: 'motion choreography', horizon: H.now },
		{ lens: 'typographic rhythm', horizon: H.now },
		{ lens: 'sound-off video captions', horizon: H.now },
		{ lens: 'one-handed mobile flows', horizon: H.now },
		{ lens: 'ambient status without notification spam', horizon: H.mid },
		{ lens: 'generative layout variants under design tokens', horizon: H.mid },
		{ lens: 'spatial preview for AR-capable devices', horizon: H.platform },
		{ lens: 'haptic confirm on supported mobile', horizon: H.platform }
	];

	for (const theme of innovationThemes) {
		for (const { lens, horizon } of innovationLenses) {
			if (
				add({
					pillar: 'innovation-ux',
					horizon,
					priority: horizon === H.now ? 'P1' : 'P2',
					title: `${theme}: ${lens}`,
					acceptance: `Design review + e2e records ${lens} on ${theme}`
				})
			) {
				break;
			}
		}
		if (items.length >= targetCount) return items;
	}

	const businessFlows = [
		'Multi-seller order split with independent refunds',
		'Inventory reservation TTL aligned to checkout timer',
		'Automatic low-stock hide vs warn policy per seller',
		'Partnership application SLA escalations',
		'Payout hold until delivery proof window',
		'Tax invoice numbering for B2B org checkouts',
		'COD risk scoring by region and basket',
		'Return routing to correct seller warehouse',
		'Promo stack simulator in admin before launch',
		'Order event stream replay for support training'
	];

	for (let year = 0; year < 4; year++) {
		const horizon = [H.now, H.mid, H.platform, H.ecosystem][year];
		for (const flow of businessFlows) {
			if (
				add({
					pillar: 'business',
					horizon,
					priority: year === 0 ? 'P1' : 'P2',
					title: `[Gen ${year + 1}] ${flow}`,
					acceptance: `Journey test documents ${flow}`
				})
			) {
				return items;
			}
		}
	}

	const securityAdv = [
		'Seller API scoped tokens with rotation UI',
		'Org-level audit export signed hashes',
		'Upload content-type sniff hardening regression test',
		'Webhook replay idempotency keys per seller',
		'Admin break-glass session with mandatory post-mortem',
		'PII field vault with column-level encryption roadmap',
		'Dependency SBOM in CI gate',
		'Prompt injection guardrails on any AI assist surfacing',
		'Device-bound step-up for payout changes',
		'Rate limit budgets per org tier'
	];

	for (const horizon of [H.now, H.mid, H.platform]) {
		for (const item of securityAdv) {
			if (
				add({
					pillar: 'security',
					horizon,
					priority: horizon === H.now ? 'P0' : 'P1',
					title: item,
					acceptance: `Security roadmap verifier or penetration note covers: ${item}`
				})
			) {
				return items;
			}
		}
	}

	const perfGreen = [
		'Image CDN policy per viewport DPR',
		'Route-level partial hydration audit',
		'Edge cache tags for seller storefront pages',
		'DB query budget per request class',
		'Neon cold-start warmup on deploy',
		'Service worker offline shell for cart read-only',
		'Carbon estimate badge optional in footer',
		'Bundle analyzer gate on main thread JS regression',
		'Prefetch PDP only on intent hover',
		'Streaming SSR for home hero LCP'
	];

	for (const horizon of [H.now, H.mid, H.platform]) {
		for (const item of perfGreen) {
			if (
				add({
					pillar: 'perf',
					horizon,
					title: item,
					acceptance: `Perf probe documents baseline and post-change metric for: ${item}`
				})
			) {
				return items;
			}
		}
	}

	const aiItems = [
		'On-device size recommendation from purchase history',
		'Search query autocomplete with merchant-safe filtering',
		'Review summarization with cite-to-source paragraphs',
		'Admin copilot for bulk attribute fills with diff review',
		'Seller demand forecast from anonymized cohorts',
		'Fraud score explainability panel for staff',
		'Accessible alt-text suggestions human-approved',
		'Personalized home rails with opt-out forever',
		'Chat handoff to human with full cart context',
		'Embedding refresh job with versioned index rollback'
	];

	for (const horizon of [H.mid, H.platform, H.ecosystem]) {
		for (const item of aiItems) {
			if (
				add({
					pillar: 'ai-commerce',
					horizon,
					title: item,
					acceptance: `Eval harness or human review sign-off for: ${item}`
				})
			) {
				return items;
			}
		}
	}

	const platformApi = [
		'Public read API for catalog with stable pagination cursors',
		'Webhook catalog for order lifecycle events',
		'OAuth apps for seller integrations',
		'GraphQL experimental flag with complexity budget',
		'Sandbox orgs with synthetic data refresh',
		'CLI for staff bulk imports with dry-run',
		'OpenAPI spec published on each release tag',
		'SDK typings for TypeScript consumers',
		'Idempotent mutation headers documented',
		'Version sunset policy with 24-month notice'
	];

	for (const horizon of [H.mid, H.platform, H.ecosystem]) {
		for (const item of platformApi) {
			if (
				add({
					pillar: 'platform',
					horizon,
					title: item,
					acceptance: `Partner doc + contract test for: ${item}`
				})
			) {
				return items;
			}
		}
	}

	const regionalMm = [
		'KBZPay / Wave pay adapter seam',
		'Township-aware shipping matrix',
		'Myanmar Unicode font fallbacks audited',
		'Paraglide my copy parity score ≥95% on storefront',
		'Public holidays aware delivery promises',
		'MM phone OTP deliverability monitoring',
		'Cash deposit receipt upload flow',
		'Localized sizing charts for regional apparel',
		'Right-to-left ready token layer (future locales)',
		'Burmese numerals toggle in prices'
	];

	for (const horizon of [H.now, H.mid, H.platform]) {
		for (const item of regionalMm) {
			if (
				add({
					pillar: 'regional',
					horizon,
					title: item,
					acceptance: `Regional verifier or locale e2e for: ${item}`
				})
			) {
				return items;
			}
		}
	}

	const epochPrimitives = [
		'Commerce intents as signed portable objects',
		'Seller reputation anchored to verifiable credentials',
		'Customer data portability export in minutes not days',
		'Offline-first cart merge with causal ordering',
		'Cross-border settlement via stablecoin adapter (optional)',
		'Open catalog federation protocol compatibility layer',
		'Zero-knowledge proof age gates for restricted goods',
		'Repairability and longevity score on PDP',
		'Circular resale lane integrated with original warranty',
		'Post-quantum TLS cipher readiness monitoring',
		'Human-in-the-loop AI pricing ethics board hook',
		'Long-horizon schema migration without big bang',
		'Archival cold storage for orders beyond 7 years',
		'Universal design system tokens across web and native shells',
		'Energy-aware compute scheduling for batch jobs'
	];

	for (const item of epochPrimitives) {
		for (const horizon of [H.ecosystem, H.epoch]) {
			if (
				add({
					pillar: 'future-primitives',
					horizon,
					priority: 'P3',
					title: item,
					acceptance: `Architecture decision record published for: ${item}`
				})
			) {
				return items;
			}
		}
	}

	// Fill remaining slots with cross-cutting excellence checks (deterministic).
	const fillers = [
		'documentation drift check in CI',
		'storybook or playground for each shop primitive',
		'feature flag hygiene quarterly audit',
		'error budget policy per pillar',
		'on-call runbook links from admin header',
		'database branch per PR preview automation',
		'chaos test Neon failover quarterly',
		'privacy impact assessment template used per epic',
		'customer advisory board feedback tag in issues',
		'design debt register visible to eng'
	];

	let fillerIdx = 0;
	while (items.length < targetCount) {
		const topic = fillers[fillerIdx % fillers.length];
		add({
			pillar: 'engineering-culture',
			horizon: H.now,
			priority: 'P2',
			title: `Excellence loop ${fillerIdx + 1}: ${topic}`,
			acceptance: `Logged in docs/ops with owner and date for: ${topic}`
		});
		fillerIdx += 1;
	}

	return items.slice(0, targetCount);
}