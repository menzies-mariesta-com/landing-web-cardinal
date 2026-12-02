import { describe, expect, it } from 'vitest';
import { bcp47ForLocale } from '#lib/i18n/locale-bcp47.ts';

describe('bcp47ForLocale', () => {
	it('maps storefront locales to Intl tags', () => {
		expect(bcp47ForLocale('en')).toBe('en-US');
		expect(bcp47ForLocale('my')).toBe('my-MM');
	});
});