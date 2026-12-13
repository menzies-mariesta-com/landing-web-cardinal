import type { UxsHomeOnlyCheck, UxsRouteCheck } from '#lib/storefront/uxs-checks.ts';

const BASE_HOME: UxsRouteCheck[] = [
	'mobile-layout',
	'empty-state',
	'loading-skeleton',
	'error-recovery',
	'focus-order',
	'cta-hierarchy',
	'image-fallback',
	'trust-signals',
	'sticky-cart',
	'reduce-cls',
	'offline-hint'
];

/** Per-route storefront UX checks considered implemented (others render honest na beacons). */
export function uxsImplementedForRoute(route: string): UxsRouteCheck[] {
	switch (route) {
		case '/':
			return [...BASE_HOME, 'currency-display', 'form-labels', 'inline-validation'];
		case '/search':
		case '/cart':
		case '/checkout':
			return [...BASE_HOME, 'breadcrumb', 'currency-display', 'form-labels', 'inline-validation'];
		case '/checkout/success':
			return [...BASE_HOME, 'breadcrumb', 'currency-display'];
		case '/p/[slug]':
		case '/c/[...slug]':
			return [...BASE_HOME, 'breadcrumb', 'currency-display', 'form-labels'];
		case '/about':
		case '/returns':
			return [...BASE_HOME, 'breadcrumb', 'trust-signals'];
		case '/contact':
			return [...BASE_HOME, 'breadcrumb', 'trust-signals', 'form-labels', 'inline-validation'];
		case '/pricing':
		case '/sell':
			return [...BASE_HOME, 'breadcrumb', 'trust-signals', 'currency-display', 'cta-hierarchy'];
		default:
			return BASE_HOME;
	}
}

export function uxsHomeOnlyImplemented(): UxsHomeOnlyCheck[] {
	return [
		'hero-hierarchy',
		'lineage-discovery',
		'trust-above-fold',
		'syndicated-reviews',
		'flash-urgency'
	];
}