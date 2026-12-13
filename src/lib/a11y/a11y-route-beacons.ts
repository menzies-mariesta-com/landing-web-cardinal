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

export const ACCOUNT_A11Y_ROUTE_BEACONS = [
	'/account',
	'/account/orders',
	'/account/orders/[id]',
	'/account/addresses',
	'/account/wishlist',
	'/account/security',
	'/account/notifications',
	'/invite/[token]'
] as const;

export const AUTH_A11Y_ROUTE_BEACONS = [
	'/login',
	'/login/two-factor',
	'/forgot-password',
	'/verify-email',
	'/logout',
	'/orders/track'
] as const;

export const ADMIN_A11Y_ROUTE_BEACONS = [
	'/admin',
	'/admin/products',
	'/admin/categories',
	'/admin/orders',
	'/admin/orders/[id]',
	'/admin/returns',
	'/admin/reviews',
	'/admin/promos',
	'/admin/settings',
	'/admin/import',
	'/admin/team',
	'/admin/featured',
	'/admin/audit'
] as const;

export type StorefrontA11yRoute = (typeof STOREFRONT_A11Y_ROUTE_BEACONS)[number];