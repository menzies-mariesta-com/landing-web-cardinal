/** Account UX checklist slugs from scripts/checklists/manifest.json (UXA). */
export const ACCOUNT_UX_CHECKS = [
	'nav-clarity',
	'status-badges',
	'pagination',
	'confirm-destructive',
	'email-prefs',
	'session-feedback',
	'address-validation',
	'wishlist-stock',
	'print-friendly',
	'mobile-nav'
] as const;

export type AccountUxCheck = (typeof ACCOUNT_UX_CHECKS)[number];

export const AUTH_UX_CHECKS = [
	'otp-ux',
	'oauth-errors',
	'2fa-recovery',
	'rate-limit-ui',
	'csrf-safe'
] as const;

export type AuthUxCheck = (typeof AUTH_UX_CHECKS)[number];

/** Routes that use signed-in account shell checks (per backlog-surfaces accountRoutes). */
export const ACCOUNT_UX_ROUTES = [
	'/account',
	'/account/orders',
	'/account/orders/[id]',
	'/account/addresses',
	'/account/wishlist',
	'/account/security',
	'/invite/[token]'
] as const;

export const AUTH_UX_ROUTES = [
	'/login',
	'/login/two-factor',
	'/forgot-password',
	'/verify-email',
	'/logout',
	'/orders/track'
] as const;