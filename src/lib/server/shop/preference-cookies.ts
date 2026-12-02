import type { Cookies } from '@sveltejs/kit';
import {
	COMPARE_COOKIE,
	CONSENT_COOKIE,
	MAX_COMPARE_PRODUCTS,
	MAX_RECENT_PRODUCTS,
	RECENT_PRODUCTS_COOKIE,
	parseConsentChoice,
	parseSlugListCookie,
	preferencesAllowed,
	pushSlug
} from '#lib/domain/shop-cookies.ts';

const cookieOpts = (secure: boolean) => ({
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	secure,
	maxAge: 60 * 60 * 24 * 180
});

export function readConsent(cookies: Cookies): ReturnType<typeof parseConsentChoice> {
	return parseConsentChoice(cookies.get(CONSENT_COOKIE));
}

export function applyConsent(cookies: Cookies, choice: 'all' | 'essential', secure: boolean) {
	cookies.set(CONSENT_COOKIE, choice, cookieOpts(secure));
	if (choice === 'essential') {
		cookies.delete(RECENT_PRODUCTS_COOKIE, { path: '/' });
		cookies.delete(COMPARE_COOKIE, { path: '/' });
	}
}

export function recordRecentProduct(cookies: Cookies, slug: string, secure: boolean) {
	if (!preferencesAllowed(readConsent(cookies))) return;
	const list = pushSlug(parseSlugListCookie(cookies.get(RECENT_PRODUCTS_COOKIE)), slug, MAX_RECENT_PRODUCTS);
	cookies.set(RECENT_PRODUCTS_COOKIE, JSON.stringify(list), cookieOpts(secure));
}

export function readCompareSlugs(cookies: Cookies): string[] {
	if (!preferencesAllowed(readConsent(cookies))) return [];
	return parseSlugListCookie(cookies.get(COMPARE_COOKIE)).slice(0, MAX_COMPARE_PRODUCTS);
}

export function toggleCompareSlug(cookies: Cookies, slug: string, secure: boolean): string[] {
	if (!preferencesAllowed(readConsent(cookies))) return [];
	let list = parseSlugListCookie(cookies.get(COMPARE_COOKIE));
	if (list.includes(slug)) {
		list = list.filter((s) => s !== slug);
	} else {
		list = pushSlug(list, slug, MAX_COMPARE_PRODUCTS);
	}
	cookies.set(COMPARE_COOKIE, JSON.stringify(list), cookieOpts(secure));
	return list;
}