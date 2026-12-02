import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';

export async function lookupGuestOrder(email: string, orderNumber: string) {
	const normalizedEmail = email.trim().toLowerCase();
	const normalizedOrder = orderNumber.trim().toUpperCase();
	if (!normalizedEmail || !normalizedOrder) return null;

	const [order] = await db
		.select()
		.from(s.order)
		.where(
			and(
				eq(s.order.orderNumber, normalizedOrder),
				sql`lower(${s.order.guestEmail}) = ${normalizedEmail}`
			)
		);

	if (!order) return null;

	const lines = await db.select().from(s.orderLine).where(eq(s.orderLine.orderId, order.id));
	const shipments = await db.select().from(s.shipment).where(eq(s.shipment.orderId, order.id));

	return {
		orderNumber: order.orderNumber,
		status: order.status,
		paymentStatus: order.paymentStatus,
		placedAt: order.placedAt,
		totalCents: order.totalCents,
		lines: lines.map((l) => ({
			title: l.titleSnapshot,
			qty: l.qty,
			shippedQty: l.shippedQty
		})),
		shipments: shipments.map((sh) => ({
			label: sh.label,
			carrier: sh.carrier,
			trackingNumber: sh.trackingNumber,
			shippedAt: sh.shippedAt
		}))
	};
}