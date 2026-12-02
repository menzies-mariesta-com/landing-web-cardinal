import { baseLocale, localizeHref, locales, type Locale } from '#lib/paraglide/runtime.js';

export type HreflangLink = { hreflang: string; href: string };

/** Alternate links for the current canonical path (delocalized path segment). */
export function hreflangLinksForPath(path: string, origin: string): HreflangLink[] {
	const normalized = path.startsWith('/') ? path : `/${path}`;
	const links: HreflangLink[] = locales.map((locale: Locale) => ({
		hreflang: locale,
		href: new URL(localizeHref(normalized, { locale }), origin).href
	}));
	links.push({
		hreflang: 'x-default',
		href: new URL(localizeHref(normalized, { locale: baseLocale }), origin).href
	});
	return links;
}