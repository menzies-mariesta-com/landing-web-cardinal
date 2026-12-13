import type { A11yRouteCheck } from '#lib/a11y/a11y-checks.ts';

/** Provided on every public storefront page via root layout + shared components. */
export const STOREFRONT_LAYOUT_A11Y: A11yRouteCheck[] = [
	'keyboard-trap',
	'escape-dismiss',
	'img-alt',
	'live-toasts',
	'heading-order',
	'link-purpose',
	'focus-visible',
	'touch-target',
	'menu-button',
	'reduced-motion',
	'color-not-only'
];

function withLayout(extra: readonly A11yRouteCheck[]): A11yRouteCheck[] {
	return [...new Set<A11yRouteCheck>([...STOREFRONT_LAYOUT_A11Y, ...extra])];
}

/** Which route checks are implemented (others render honest `na` beacons). */
export function a11yImplementedForRoute(route: string): A11yRouteCheck[] {
	switch (route) {
		case '/':
			return withLayout([
				'roving-tabindex',
				'form-describedby',
				'sort-announce',
				'pagination-current',
				'modal-focus',
				'table-semantics',
				'contrast-aa'
			]);
		case '/search':
			return withLayout(['form-describedby', 'sort-announce', 'pagination-current', 'table-semantics', 'contrast-aa']);
		case '/cart':
			return withLayout(['form-describedby', 'contrast-aa']);
		case '/checkout':
			return withLayout(['form-describedby', 'modal-focus', 'contrast-aa']);
		case '/checkout/success':
			return withLayout(['contrast-aa']);
		case '/p/[slug]':
			return withLayout(['form-describedby', 'sort-announce', 'roving-tabindex', 'modal-focus', 'contrast-aa']);
		case '/c/[...slug]':
			return withLayout(['sort-announce', 'pagination-current', 'contrast-aa']);
		case '/about':
		case '/contact':
		case '/returns':
		case '/pricing':
		case '/sell':
			return withLayout(['form-describedby', 'contrast-aa']);
		case '/account':
		case '/account/orders':
		case '/account/orders/[id]':
		case '/account/addresses':
		case '/account/wishlist':
		case '/account/security':
		case '/account/notifications':
		case '/account/membership':
		case '/account/partnership':
		case '/invite/[token]':
			return withLayout([
				'form-describedby',
				'modal-focus',
				'pagination-current',
				'table-semantics',
				'contrast-aa'
			]);
		case '/login':
		case '/login/two-factor':
		case '/forgot-password':
		case '/verify-email':
		case '/logout':
		case '/orders/track':
			return withLayout(['form-describedby', 'contrast-aa', 'modal-focus']);
		case '/admin':
		case '/admin/products':
		case '/admin/categories':
		case '/admin/orders':
		case '/admin/orders/[id]':
		case '/admin/returns':
		case '/admin/reviews':
		case '/admin/promos':
		case '/admin/settings':
		case '/admin/import':
		case '/admin/team':
		case '/admin/featured':
		case '/admin/audit':
		case '/admin/membership':
		case '/admin/partnership':
			return withLayout([
				'form-describedby',
				'sort-announce',
				'pagination-current',
				'table-semantics',
				'contrast-aa',
				'modal-focus'
			]);
		default:
			return [...STOREFRONT_LAYOUT_A11Y];
	}
}

/** Normalize pathname to backlog route keys for a11y beacons. */
export function a11yRouteLabel(pathname: string): string {
	if (pathname.startsWith('/invite/')) return '/invite/[token]';
	if (pathname.startsWith('/account/orders/') && pathname !== '/account/orders') {
		return '/account/orders/[id]';
	}
	if (pathname.startsWith('/admin/orders/') && pathname !== '/admin/orders') {
		return '/admin/orders/[id]';
	}
	if (pathname.startsWith('/p/')) return '/p/[slug]';
	if (pathname.startsWith('/c/')) return '/c/[...slug]';
	return pathname;
}