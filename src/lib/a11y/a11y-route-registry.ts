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
			return withLayout(['form-describedby', 'contrast-aa']);
		default:
			return [...STOREFRONT_LAYOUT_A11Y];
	}
}