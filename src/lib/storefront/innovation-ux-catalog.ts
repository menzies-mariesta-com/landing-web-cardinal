/**
 * Roadmap 2 innovation-ux ledger (R2-0271–R2-0390).
 * Order must match scripts/roadmap-2-extensions.mjs themes × lenses.
 */

export const INNOVATION_UX_LENSES = [
	{ slug: 'motion-choreography', title: 'motion choreography' },
	{ slug: 'typographic-rhythm', title: 'typographic rhythm' },
	{ slug: 'sound-off-video-captions', title: 'sound-off video captions' },
	{ slug: 'one-handed-mobile-flows', title: 'one-handed mobile flows' },
	{ slug: 'ambient-status', title: 'ambient status without notification spam' },
	{ slug: 'generative-layout-variants', title: 'generative layout variants under design tokens' },
	{ slug: 'spatial-preview-ar', title: 'spatial preview for AR-capable devices' },
	{ slug: 'haptic-confirm-mobile', title: 'haptic confirm on supported mobile' }
] as const;

export type InnovationUxLensSlug = (typeof INNOVATION_UX_LENSES)[number]['slug'];

export const INNOVATION_UX_THEMES = [
	{
		slug: 'home-cinema-hero',
		title: 'Home cinema hero',
		testPath: '/',
		hostFiles: ['src/lib/components/shop/HomeCinemaHero.svelte']
	},
	{
		slug: 'pdp-editorial-blocks',
		title: 'PDP editorial blocks',
		testPath: '/p/relic-piece-1',
		hostFiles: ['src/routes/p/[slug]/+page.svelte']
	},
	{
		slug: 'category-storytelling',
		title: 'Category storytelling',
		testPath: '/c/tech',
		hostFiles: ['src/routes/c/[...slug]/+page.svelte']
	},
	{
		slug: 'search-zero-query-discovery',
		title: 'Search zero-query discovery',
		testPath: '/search',
		hostFiles: ['src/routes/search/+page.svelte']
	},
	{
		slug: 'cart-glanceable-summary',
		title: 'Cart glanceable summary',
		testPath: '/cart',
		hostFiles: ['src/routes/cart/+page.svelte']
	},
	{
		slug: 'checkout-calm-mode',
		title: 'Checkout calm mode',
		testPath: '/checkout',
		hostFiles: ['src/routes/checkout/+page.svelte']
	},
	{
		slug: 'account-timeline',
		title: 'Account timeline',
		testPath: '/account',
		hostFiles: ['src/routes/account/+page.svelte'],
		requiresAuth: true
	},
	{
		slug: 'admin-product-studio',
		title: 'Admin product studio',
		testPath: '/admin/products',
		hostFiles: ['src/lib/components/admin/AdminProductStudio.svelte'],
		requiresAuth: true
	},
	{
		slug: 'seller-analytics',
		title: 'Seller analytics',
		testPath: '/seller',
		hostFiles: ['src/lib/components/seller/SellerDashboard.svelte'],
		requiresAuth: true
	},
	{
		slug: 'wishlist-mood-boards',
		title: 'Wishlist mood boards',
		testPath: '/account/wishlist',
		hostFiles: ['src/routes/account/wishlist/+page.svelte'],
		requiresAuth: true
	},
	{
		slug: 'compare-matrix',
		title: 'Compare matrix',
		testPath: '/compare',
		hostFiles: ['src/routes/compare/+page.svelte']
	},
	{
		slug: 'flash-sale-theater',
		title: 'Flash sale theater',
		testPath: '/',
		hostFiles: ['src/routes/+page.svelte']
	},
	{
		slug: 'lineage-editorial-chips',
		title: 'Lineage editorial chips',
		testPath: '/p/relic-piece-1',
		hostFiles: ['src/lib/components/shop/pdp/ProductPdpHighlights.svelte']
	},
	{
		slug: 'contact-concierge',
		title: 'Contact concierge',
		testPath: '/contact',
		hostFiles: ['src/routes/contact/+page.svelte']
	},
	{
		slug: 'order-tracking-map',
		title: 'Order tracking map',
		testPath: '/account/orders',
		hostFiles: ['src/routes/account/orders/+page.svelte'],
		requiresAuth: true
	}
] as const;

const ROADMAP_BASE = 271;

export function innovationUxRoadmapId(themeIndex: number, lensIndex: number): string {
	return `R2-${String(ROADMAP_BASE + themeIndex * 8 + lensIndex).padStart(4, '0')}`;
}

export function innovationUxMarker(themeSlug: string, lensSlug: InnovationUxLensSlug): string {
	return `${themeSlug}/${lensSlug}`;
}

export const INNOVATION_UX_ENTRIES = INNOVATION_UX_THEMES.flatMap((theme, themeIndex) =>
	INNOVATION_UX_LENSES.map((lens, lensIndex) => ({
		id: innovationUxRoadmapId(themeIndex, lensIndex),
		themeSlug: theme.slug,
		themeTitle: theme.title,
		lensSlug: lens.slug,
		lensTitle: lens.title,
		marker: innovationUxMarker(theme.slug, lens.slug),
		testPath: theme.testPath,
		hostFiles: [...theme.hostFiles],
		requiresAuth: 'requiresAuth' in theme ? theme.requiresAuth === true : false,
		acceptance: `Design review + e2e records ${lens.title} on ${theme.title}`
	}))
);

export function innovationUxRoadmapIdRange(): string[] {
	return INNOVATION_UX_ENTRIES.map((e) => e.id);
}