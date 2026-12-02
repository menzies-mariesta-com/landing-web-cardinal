import { describe, expect, it } from 'vitest';
import { POLICY_LAST_UPDATED, returnAndWarrantyPolicy } from '#lib/domain/policies.ts';
import {
	categoryLeafSlug,
	checkoutSuccessFlags,
	productStarFilter,
	searchFiltersFromUrl
} from '#lib/testing/storefront-load-logic.ts';

describe('TST unit-load: storefront load logic', () => {
	it('category leaf slug resolves nested paths', () => {
		expect(categoryLeafSlug('tech')).toBe('tech');
		expect(categoryLeafSlug('tech/gadgets')).toBe('gadgets');
	});

	it('checkout success flags bank instructions', () => {
		expect(
			checkoutSuccessFlags({
				orderNumber: 'ORD-1',
				paymentQuery: null,
				orderPaymentMethod: 'cod'
			})
		).toEqual({ hasOrder: true, showBankInstructions: false });
		expect(
			checkoutSuccessFlags({
				orderNumber: null,
				paymentQuery: 'bank',
				orderPaymentMethod: undefined
			})
		).toEqual({ hasOrder: false, showBankInstructions: true });
	});

	it('search filters parse from URL', () => {
		const params = new URLSearchParams('q=watch&sort=price_asc&lineage=relic&page=2&rating=4');
		expect(searchFiltersFromUrl(params)).toMatchObject({
			q: 'watch',
			sort: 'price_asc',
			lineage: 'relic',
			page: 2,
			minRating: 4
		});
		expect(searchFiltersFromUrl(new URLSearchParams('sort=bad')).sort).toBe('newest');
	});

	it('product star filter accepts 1–5 only', () => {
		expect(productStarFilter(new URLSearchParams('stars=3'))).toBe(3);
		expect(productStarFilter(new URLSearchParams('stars=9'))).toBeNull();
	});

	it('/returns policy content is load-ready (static route)', () => {
		expect(returnAndWarrantyPolicy.length).toBeGreaterThan(0);
		expect(POLICY_LAST_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
	});
});