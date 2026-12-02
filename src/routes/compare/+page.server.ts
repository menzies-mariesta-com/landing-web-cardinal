import type { PageServerLoad } from './$types';
import {
	readCompareSlugs,
	readConsent
} from '#lib/server/shop/preference-cookies.ts';
import { compareCardsForSlugs } from '#lib/server/shop/compare.ts';
import { parseSlugListCookie, preferencesAllowed, RECENT_PRODUCTS_COOKIE } from '#lib/domain/shop-cookies.ts';

export const load: PageServerLoad = async ({ cookies, parent }) => {
	await parent();
	const consent = readConsent(cookies);
	const slugs = readCompareSlugs(cookies);
	const items = await compareCardsForSlugs(slugs);
	const recent =
		consent === 'all' ? parseSlugListCookie(cookies.get(RECENT_PRODUCTS_COOKIE)).slice(0, 8) : [];
	const recentCards = recent.length ? await compareCardsForSlugs(recent) : [];
	return { items, recentCards, preferencesEnabled: preferencesAllowed(consent) };
};