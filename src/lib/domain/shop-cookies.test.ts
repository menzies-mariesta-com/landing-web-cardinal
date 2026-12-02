import { describe, expect, it } from 'vitest';
import { parseConsentChoice, preferencesAllowed, pushSlug } from './shop-cookies.ts';

describe('shop cookies', () => {
	it('parses consent', () => {
		expect(parseConsentChoice('all')).toBe('all');
		expect(preferencesAllowed('all')).toBe(true);
		expect(preferencesAllowed('essential')).toBe(false);
	});

	it('pushSlug dedupes', () => {
		expect(pushSlug(['a', 'b'], 'a', 4)).toEqual(['a', 'b']);
	});
});