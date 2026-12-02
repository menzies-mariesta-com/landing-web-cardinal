import type { TstCheck } from '#lib/testing/tst-checks.ts';

const NON_VISUAL: TstCheck[] = ['unit-load', 'action-test', 'a11y-e2e'];

/** Checks automated for each storefront route (visual-reg deferred). */
export function tstImplementedForRoute(route: string): TstCheck[] {
	if (route === '/returns' || route === '/about' || route === '/contact' || route === '/search') {
		return NON_VISUAL;
	}
	if (
		route === '/' ||
		route === '/cart' ||
		route === '/checkout' ||
		route === '/checkout/success' ||
		route === '/p/[slug]' ||
		route === '/c/[...slug]'
	) {
		return NON_VISUAL;
	}
	return NON_VISUAL;
}