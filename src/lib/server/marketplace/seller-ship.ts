import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { createPartialShipment } from '#lib/server/orders/index.ts';

export async function getSellerFulfillmentDetail(organizationId: number, sellerFulfillmentId: number) {
	const [fulfillment] = await db
		.select()
		.from(s.sellerFulfillment)
		.where(
			and(
				eq(s.sellerFulfillment.id, sellerFulfillmentId),
				eq(s.sellerFulfillment.organizationId, organizationId)
			)
		)
		.limit(1);
	if (!fulfillment) return null;
	const lines = await db
		.select()
		.from(s.orderLine)
		.where(
			and(eq(s.orderLine.orderId, fulfillment.orderId), eq(s.orderLine.organizationId, organizationId))
		);
	const [order] = await db.select().from(s.order).where(eq(s.order.id, fulfillment.orderId)).limit(1);
	return { fulfillment, lines, order };
}

export async function shipSellerFulfillment(
	organizationId: number,
	sellerFulfillmentId: number,
	input: {
		lines: { orderLineId: number; qty: number }[];
		carrier: string;
		trackingNumber: string;
	},
	actorUserId: string
) {
	const detail = await getSellerFulfillmentDetail(organizationId, sellerFulfillmentId);
	if (!detail) throw new Error('Fulfillment not found');
	for (const item of input.lines) {
		const line = detail.lines.find((l) => l.id === item.orderLineId);
		if (!line) throw new Error('Line not in your shop');
	}
	await createPartialShipment(
		detail.fulfillment.orderId,
		{
			lines: input.lines,
			carrier: input.carrier,
			trackingNumber: input.trackingNumber,
			label: `Seller ${organizationId}`
		},
		actorUserId
	);

	const refreshed = await db
		.select()
		.from(s.orderLine)
		.where(
			and(eq(s.orderLine.orderId, detail.fulfillment.orderId), eq(s.orderLine.organizationId, organizationId))
		);
	const allShipped = refreshed.every((l) => l.shippedQty >= l.qty);
	await db
		.update(s.sellerFulfillment)
		.set({ status: allShipped ? 'shipped' : 'processing' })
		.where(eq(s.sellerFulfillment.id, sellerFulfillmentId));
}