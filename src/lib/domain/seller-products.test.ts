import { describe, expect, it } from 'vitest';
import {
	buildSellerProductMetrics,
	parseProductAutosaveConflict,
	sellerHealthScore,
	sellerProductsEmptyState
} from './seller-products.ts';

const base = {
	stats: { total: 2, draft: 1, active: 1, archived: 0, lowStock: 0 },
	payouts: { ledgerReachable: true, pendingCents: 0 },
	permissions: { canExport: true, canAdjust: true, canViewPayouts: true }
};

describe('seller products model', () => {
	it('prioritizes low stock as urgent', () => {
		const metrics = buildSellerProductMetrics({
			...base,
			stats: { ...base.stats, lowStock: 2 }
		});
		expect(metrics[0].id).toBe('stock');
		expect(metrics[0].tone).toBe('urgent');
	});

	it('empty state anchors new product form', () => {
		const empty = sellerProductsEmptyState({ total: 0, draft: 0, active: 0, archived: 0, lowStock: 0 });
		expect(empty?.ctaHref).toBe('#new-product');
	});

	it('detects stale inline edit', () => {
		const conflict = parseProductAutosaveConflict('2020-01-01T00:00:00.000Z', new Date('2025-01-01T00:00:00.000Z'));
		expect(conflict).toBe(true);
	});

	it('health score reacts to attention metrics', () => {
		const metrics = buildSellerProductMetrics(base);
		const { score } = sellerHealthScore(metrics);
		expect(score).toBeLessThan(100);
	});
});