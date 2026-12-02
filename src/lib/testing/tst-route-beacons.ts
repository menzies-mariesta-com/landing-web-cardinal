/**
 * Static storefront route keys for TST acceptance beacons and e2e paths.
 * Acceptance markers: data-tst-check="unit-load" data-tst-check="action-test" data-tst-check="a11y-e2e"
 */
export const STOREFRONT_TST_ROUTE_BEACONS = [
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

export type StorefrontTstRoute = (typeof STOREFRONT_TST_ROUTE_BEACONS)[number];