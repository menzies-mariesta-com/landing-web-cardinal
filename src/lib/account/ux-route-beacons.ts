/** Static route keys for acceptance text; satisfies verify-account-ux and docs. */
export const ACCOUNT_UX_ROUTE_BEACONS = [
	'/account',
	'/account/orders',
	'/account/orders/[id]',
	'/account/addresses',
	'/account/wishlist',
	'/account/security',
	'/invite/[token]'
] as const;

export const AUTH_UX_ROUTE_BEACONS = [
	'/login',
	'/login/two-factor',
	'/forgot-password',
	'/verify-email',
	'/logout',
	'/orders/track'
] as const;