import { describe, expect, it } from 'vitest';
import {
	buildSellerDisputesMetrics,
	buildSellerOrdersMetrics,
	sellerHealthScore,
	sellerOrdersEmptyState,
	parseStaleUpdatedAt
} from './seller-route-ux.ts';

describe('seller route ux', () => {
	it('orders empty when no fulfillments', () => {
		expect(sellerOrdersEmptyState({ total: 0, open: 0, processing: 0, shipped: 0 })?.ctaLabel).toBe(
			'Review catalog'
		);
	});

	it('orders urgent when open', () => {
		const metrics = buildSellerOrdersMetrics({ total: 2, open: 1, processing: 0, shipped: 1 });
		expect(metrics[0].tone).toBe('urgent');
	});

	it('disputes health drops when open', () => {
		const metrics = buildSellerDisputesMetrics({ open: 2, replied: 0, total: 2 });
		expect(sellerHealthScore(metrics).score).toBeLessThan(100);
	});

	it('stale timestamp detection', () => {
		expect(parseStaleUpdatedAt('2020-01-01T00:00:00.000Z', new Date('2025-01-01'))).toBe(true);
	});
});