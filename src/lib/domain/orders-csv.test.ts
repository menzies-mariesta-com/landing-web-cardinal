import { describe, expect, it } from 'vitest';
import { ordersToCsv, type OrderExportRow } from './orders-csv.ts';

describe('ordersToCsv', () => {
	it('escapes commas and quotes in line titles', () => {
		const rows: OrderExportRow[] = [
			{
				orderNumber: 'ORD-1',
				placedAt: '2026-01-01T00:00:00.000Z',
				status: 'placed',
				paymentStatus: 'unpaid',
				paymentMethod: 'cod',
				customerEmail: 'a@b.co',
				subtotalCents: 1000,
				discountCents: 0,
				shippingCents: 100,
				taxCents: 0,
				totalCents: 1100,
				currency: 'MMK',
				lineSku: 'SKU-1',
				lineTitle: 'Widget, "special"',
				lineQty: 2,
				lineUnitPriceCents: 500
			}
		];
		const csv = ordersToCsv(rows);
		expect(csv).toContain('"Widget, ""special"""');
		expect(csv.split('\n')).toHaveLength(2);
	});
});