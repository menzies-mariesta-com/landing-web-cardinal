import type { AccountUxCheck } from '#lib/account/ux-checks.ts';

const LAYOUT_CHECKS = [
	'nav-clarity',
	'mobile-nav',
	'session-feedback',
	'email-prefs',
	'print-friendly'
] as const satisfies readonly AccountUxCheck[];

/** Merge layout guarantees with page-specific UXA checks for acceptance beacons. */
export function accountUxImplementedForPath(pathname: string): AccountUxCheck[] {
	const base = [...LAYOUT_CHECKS];
	if (pathname === '/account') {
		return [...base, 'status-badges', 'pagination', 'confirm-destructive', 'address-validation', 'wishlist-stock'];
	}
	if (pathname === '/account/orders') {
		return [...base, 'status-badges', 'pagination', 'confirm-destructive', 'wishlist-stock'];
	}
	if (pathname.startsWith('/account/orders/') && pathname !== '/account/orders') {
		return [...base, 'status-badges', 'pagination', 'confirm-destructive', 'wishlist-stock'];
	}
	if (pathname === '/account/addresses') {
		return [...base, 'pagination', 'confirm-destructive', 'address-validation'];
	}
	if (pathname === '/account/wishlist') {
		return [...base, 'pagination', 'confirm-destructive', 'wishlist-stock'];
	}
	if (pathname === '/account/security') {
		return [...base, 'confirm-destructive', 'status-badges'];
	}
	if (pathname === '/account/notifications') {
		return [...base, 'pagination', 'confirm-destructive'];
	}
	if (pathname === '/account/membership') {
		return [...base, 'confirm-destructive', 'status-badges'];
	}
	if (pathname === '/account/partnership') {
		return [...base, 'confirm-destructive', 'status-badges'];
	}
	if (pathname.startsWith('/invite/')) {
		return [
			...base,
			'confirm-destructive',
			'status-badges',
			'pagination',
			'address-validation',
			'wishlist-stock'
		];
	}
	return base;
}

export function accountUxRouteLabel(pathname: string): string {
	if (pathname.startsWith('/invite/')) return '/invite/[token]';
	if (pathname.startsWith('/account/orders/') && pathname !== '/account/orders') {
		return '/account/orders/[id]';
	}
	return pathname;
}