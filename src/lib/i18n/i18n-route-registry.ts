import type { I18nCheck } from '#lib/i18n/i18n-checks.ts';

/** Satisfied on every storefront document via root html + shared head helpers. */
export const STOREFRONT_LAYOUT_I18N: I18nCheck[] = ['rtl-ready', 'hreflang', 'number-format'];

function withLayout(extra: readonly I18nCheck[]): I18nCheck[] {
	return [...new Set<I18nCheck>([...STOREFRONT_LAYOUT_I18N, ...extra])];
}

/** Merge layout guarantees with page-specific I18 checks for acceptance beacons. */
export function i18nImplementedForRoute(route: string): I18nCheck[] {
	switch (route) {
		case '/':
		case '/search':
		case '/cart':
		case '/checkout':
		case '/checkout/success':
		case '/p/[slug]':
		case '/c/[...slug]':
		case '/about':
		case '/contact':
		case '/returns':
			return withLayout(['paraglide', 'my-locale']);
		default:
			return [...STOREFRONT_LAYOUT_I18N];
	}
}