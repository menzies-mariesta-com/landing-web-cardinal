import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, inArray } from 'drizzle-orm';
import { ordersToCsv, type OrderExportRow } from '#lib/domain/orders-csv.ts';

export async function buildOrdersExportCsv(limit = 5000): Promise<string> {
	const orders = await db.select().from(s.order).orderBy(desc(s.order.placedAt)).limit(limit);
	if (orders.length === 0) return ordersToCsv([]);

	const orderIds = orders.map((o) => o.id);
	const lines = await db.select().from(s.orderLine).where(inArray(s.orderLine.orderId, orderIds));
	const linesByOrder = new Map<number, typeof lines>();
	for (const line of lines) {
		const bucket = linesByOrder.get(line.orderId) ?? [];
		bucket.push(line);
		linesByOrder.set(line.orderId, bucket);
	}

	const rows: OrderExportRow[] = [];
	for (const o of orders) {
		const orderLines = linesByOrder.get(o.id) ?? [];
		const base = {
			orderNumber: o.orderNumber,
			placedAt: o.placedAt.toISOString(),
			status: o.status,
			paymentStatus: o.paymentStatus,
			paymentMethod: o.paymentMethod,
			customerEmail: o.guestEmail ?? o.userId ?? '',
			subtotalCents: o.subtotalCents,
			discountCents: o.discountCents,
			shippingCents: o.shippingCents,
			taxCents: o.taxCents,
			totalCents: o.totalCents,
			currency: o.currency
		};
		if (orderLines.length === 0) {
			rows.push({
				...base,
				lineSku: '',
				lineTitle: '',
				lineQty: 0,
				lineUnitPriceCents: 0
			});
			continue;
		}
		for (const line of orderLines) {
			rows.push({
				...base,
				lineSku: line.skuSnapshot,
				lineTitle: line.titleSnapshot,
				lineQty: line.qty,
				lineUnitPriceCents: line.unitPriceCents
			});
		}
	}
	return ordersToCsv(rows);
}