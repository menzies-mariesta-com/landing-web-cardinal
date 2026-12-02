export type StorefrontRouteTestContract = {
	path: string;
	serverModule: string | null;
	actionNames: readonly string[];
	e2ePath: string;
};

/** Single registry for unit-load and action-test coverage (aligned with backlog-surfaces). */
export const STOREFRONT_ROUTE_TEST_CONTRACTS: StorefrontRouteTestContract[] = [
	{ path: '/', serverModule: 'src/routes/+page.server.ts', actionNames: [], e2ePath: '/' },
	{
		path: '/search',
		serverModule: 'src/routes/search/+page.server.ts',
		actionNames: [],
		e2ePath: '/search'
	},
	{
		path: '/cart',
		serverModule: 'src/routes/cart/+page.server.ts',
		actionNames: ['update', 'remove'],
		e2ePath: '/cart'
	},
	{
		path: '/checkout',
		serverModule: 'src/routes/checkout/+page.server.ts',
		actionNames: ['place'],
		e2ePath: '/checkout'
	},
	{
		path: '/checkout/success',
		serverModule: 'src/routes/checkout/success/+page.server.ts',
		actionNames: [],
		e2ePath: '/checkout/success'
	},
	{
		path: '/p/[slug]',
		serverModule: 'src/routes/p/[slug]/+page.server.ts',
		actionNames: ['addToCart', 'review', 'reportReview', 'question', 'wishlist', 'compare'],
		e2ePath: '/p/relic-piece-1'
	},
	{
		path: '/c/[...slug]',
		serverModule: 'src/routes/c/[...slug]/+page.server.ts',
		actionNames: [],
		e2ePath: '/c/tech'
	},
	{
		path: '/about',
		serverModule: 'src/routes/about/+page.server.ts',
		actionNames: [],
		e2ePath: '/about'
	},
	{
		path: '/contact',
		serverModule: 'src/routes/contact/+page.server.ts',
		actionNames: [],
		e2ePath: '/contact'
	},
	{
		path: '/returns',
		serverModule: null,
		actionNames: [],
		e2ePath: '/returns'
	}
];

export const STOREFRONT_E2E_SAMPLE_PATHS = STOREFRONT_ROUTE_TEST_CONTRACTS.map((c) => c.e2ePath);