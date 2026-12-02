import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray, isNull } from 'drizzle-orm';

const DELIVERED_STATUSES = ['delivered', 'completed'] as const;

/** Customer may review only after this product was on a delivered or completed order. */
export async function userMayReviewProduct(userId: string, productId: number): Promise<boolean> {
	const line = await verifiedOrderLineForProduct(userId, productId);
	return line !== null;
}

/** Best eligible order line for verified-purchase badge (not already used on another review). */
export async function verifiedOrderLineForProduct(
	userId: string,
	productId: number
): Promise<{ orderLineId: number; orderId: number } | null> {
	const rows = await db
		.select({
			orderLineId: s.orderLine.id,
			orderId: s.orderLine.orderId
		})
		.from(s.orderLine)
		.innerJoin(s.order, eq(s.order.id, s.orderLine.orderId))
		.innerJoin(s.productVariant, eq(s.productVariant.id, s.orderLine.variantId))
		.leftJoin(s.review, eq(s.review.orderLineId, s.orderLine.id))
		.where(
			and(
				eq(s.order.userId, userId),
				eq(s.productVariant.productId, productId),
				inArray(s.order.status, [...DELIVERED_STATUSES]),
				isNull(s.review.id)
			)
		)
		.orderBy(desc(s.order.placedAt))
		.limit(1);
	return rows[0] ?? null;
}