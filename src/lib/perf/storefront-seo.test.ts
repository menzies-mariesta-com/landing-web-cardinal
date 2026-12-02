import { describe, expect, it } from 'vitest';
import { absoluteOgImage, itemListJsonLd, storefrontCanonicalUrl } from '#lib/perf/storefront-seo.ts';

describe('storefrontSeo', () => {
	it('builds canonical and og image URLs', () => {
		expect(storefrontCanonicalUrl('https://shop.test', '/search')).toBe('https://shop.test/search');
		expect(absoluteOgImage('https://shop.test', '/cardinal-logo.jpeg')).toBe(
			'https://shop.test/cardinal-logo.jpeg'
		);
	});

	it('emits item list JSON-LD', () => {
		const ld = itemListJsonLd('https://shop.test', [
			{ name: 'Relic lamp', url: '/p/relic-lamp' }
		]);
		expect(ld?.['@type']).toBe('ItemList');
		expect(ld).toBeTruthy();
	});
});