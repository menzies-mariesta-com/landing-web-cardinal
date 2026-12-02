import { describe, expect, it } from 'vitest';
import { hreflangLinksForPath } from '#lib/i18n/hreflang.ts';

describe('hreflangLinksForPath', () => {
	it('emits en, my, and x-default alternates', () => {
		const links = hreflangLinksForPath('/search', 'https://shop.test');
		expect(links.map((l) => l.hreflang).sort()).toEqual(['en', 'my', 'x-default']);
		expect(links.find((l) => l.hreflang === 'en')?.href).toBe('https://shop.test/search');
		expect(links.find((l) => l.hreflang === 'my')?.href).toBe('https://shop.test/my/search');
	});
});