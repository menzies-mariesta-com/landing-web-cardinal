import { describe, expect, it } from 'vitest';
import { buildSellerActionMetrics, sellerEmptyStateNextStep, sellerHealthScore } from './seller-dashboard.ts';

const baseInput = {
	stats: { products: 2, openOrders: 0, lowStockSkus: 0, openDisputes: 0, pendingModeration: 0 },
	payouts: { ledgerReachable: true, pendingCents: 0 },
	permissions: { canExport: true, canViewPayouts: true }
};

describe('seller dashboard model', () => {
	it('surfaces urgent fulfillments first', () => {
		const metrics = buildSellerActionMetrics({
			...baseInput,
			stats: { ...baseInput.stats, openOrders: 3 }
		});
		expect(metrics[0].id).toBe('fulfill');
		expect(metrics[0].tone).toBe('attention');
	});

	it('health score drops on disputes', () => {
		const metrics = buildSellerActionMetrics({
			...baseInput,
			stats: { ...baseInput.stats, openDisputes: 1 }
		});
		const { score } = sellerHealthScore(metrics);
		expect(score).toBeLessThan(100);
	});

	it('empty state points to first product', () => {
		const empty = sellerEmptyStateNextStep({ ...baseInput.stats, products: 0 });
		expect(empty?.ctaHref).toBe('/seller/products');
	});
});