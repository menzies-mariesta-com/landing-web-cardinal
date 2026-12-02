import { getLocale, type Locale } from '#lib/paraglide/runtime.js';

/** BCP 47 tags for Intl APIs (en → en-US, my → my-MM). */
export function bcp47ForLocale(locale: Locale | string): string {
	switch (locale) {
		case 'my':
			return 'my-MM';
		case 'en':
		default:
			return 'en-US';
	}
}

export function activeBcp47Locale(): string {
	return bcp47ForLocale(getLocale());
}