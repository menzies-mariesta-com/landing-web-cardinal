/**
 * Storefront route keys for A11y acceptance beacons and Playwright smoke.
 * Acceptance: data-a11y-route="..." data-a11y-check="..."
 */
export const STOREFRONT_A11Y_ROUTE_BEACONS = [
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

export type StorefrontA11yRoute = (typeof STOREFRONT_A11Y_ROUTE_BEACONS)[number];