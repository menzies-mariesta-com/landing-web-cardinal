/** Static route keys for acceptance text; satisfies verify-storefront-perf and docs. */
export const STOREFRONT_PERF_ROUTE_BEACONS = [
	'/',
	'/search',
	'/cart',
	'/checkout',
	'/checkout/success',
	'/p/[slug]',
	'/c/[...slug]',
	'/about',
	'/contact',
	'/returns'
] as const;