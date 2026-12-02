import type { PerfCheck } from '#lib/perf/perf-checks.ts';

/** Checks satisfied for every public storefront route via root layout. */
export const STOREFRONT_LAYOUT_PERF: PerfCheck[] = [
	'prefetch',
	'reduce-js',
	'cache-headers',
	'a11y-axe',
	'lazy-below',
	'lcp',
	'seo-meta',
	'og-tags'
];

function withLayout(extra: readonly PerfCheck[]): PerfCheck[] {
	return [...new Set<PerfCheck>([...STOREFRONT_LAYOUT_PERF, ...extra])];
}

/** Merge layout guarantees with page-specific PRF checks for acceptance beacons. */
export function perfImplementedForRoute(route: string): PerfCheck[] {
	switch (route) {
		case '/':
			return withLayout(['img-enhanced', 'structured-data']);
		case '/p/[slug]':
			return withLayout(['img-enhanced', 'structured-data']);
		case '/search':
		case '/c/[...slug]':
			return withLayout(['structured-data']);
		case '/cart':
		case '/checkout':
		case '/checkout/success':
		case '/about':
		case '/contact':
		case '/returns':
			return withLayout(['structured-data']);
		default:
			return [...STOREFRONT_LAYOUT_PERF];
	}
}

/** Routes without a category hero image still pass img-enhanced when no hero is shown. */
export function perfHeroImageApplicable(route: string): boolean {
	return route === '/' || route === '/p/[slug]';
}