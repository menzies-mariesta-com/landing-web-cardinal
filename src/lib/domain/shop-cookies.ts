/** Shop preference cookies (require consent). Auth and guest cart are separate (always on). */

export const CONSENT_COOKIE = 'cardinal_consent';
export const RECENT_PRODUCTS_COOKIE = 'cardinal_recent';
export const COMPARE_COOKIE = 'cardinal_compare';

export const MAX_RECENT_PRODUCTS = 12;
export const MAX_COMPARE_PRODUCTS = 4;

export type CookieConsentChoice = 'all' | 'essential' | '';

export function parseConsentChoice(raw: string | undefined): CookieConsentChoice {
	if (raw === 'all' || raw === 'essential') return raw;
	return '';
}

export function preferencesAllowed(consent: CookieConsentChoice): boolean {
	return consent === 'all';
}

export function parseSlugListCookie(raw: string | undefined): string[] {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((s): s is string => typeof s === 'string' && s.length > 0).slice(0, 50);
	} catch {
		return [];
	}
}

export function pushSlug(list: string[], slug: string, max: number): string[] {
	const next = [slug, ...list.filter((s) => s !== slug)];
	return next.slice(0, max);
}