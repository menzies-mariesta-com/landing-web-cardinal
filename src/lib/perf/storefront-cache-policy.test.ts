import { describe, expect, it } from 'vitest';
import { storefrontHtmlCacheControl } from '#lib/perf/storefront-cache-policy.ts';

describe('storefrontHtmlCacheControl', () => {
	it('caches public marketing pages briefly', () => {
		expect(storefrontHtmlCacheControl('/')).toMatch(/public/);
		expect(storefrontHtmlCacheControl('/about')).toMatch(/public/);
	});

	it('avoids storing private checkout and account HTML', () => {
		expect(storefrontHtmlCacheControl('/cart')).toBe('private, no-store');
		expect(storefrontHtmlCacheControl('/checkout')).toBe('private, no-store');
		expect(storefrontHtmlCacheControl('/account')).toBe('private, no-store');
	});
});