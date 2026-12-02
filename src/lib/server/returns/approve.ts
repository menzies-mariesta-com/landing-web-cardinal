import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { canTransitionOrder } from '#lib/domain/order-machine.ts';
import type { OrderStatus } from '#lib/domain/enums.ts';
import { transitionOrder } from '#lib/server/orders/index.ts';

/** Approve return request, transition order to returned, restore sellable stock per line. */
export async function approveReturnRequest(returnRequestId: number, actorUserId: string) {
	const [req] = await db.select().from(s.returnRequest).where(eq(s.returnRequest.id, returnRequestId));
	if (!req) throw new Error('Return request not found');
	if (req.status !== 'requested') throw new Error('Return is not pending approval');

	await db.transaction(async (tx) => {
		await tx.update(s.returnRequest).set({ status: 'approved' }).where(eq(s.returnRequest.id, returnRequestId));

		const lines = await tx.select().from(s.orderLine).where(eq(s.orderLine.orderId, req.orderId));
		for (const line of lines) {
			const restoreQty = line.shippedQty > 0 ? line.shippedQty : line.qty;
			if (restoreQty <= 0) continue;
			const [variant] = await tx
				.select()
				.from(s.productVariant)
				.where(eq(s.productVariant.id, line.variantId));
			if (!variant) continue;
			await tx
				.update(s.productVariant)
				.set({ stockQty: variant.stockQty + restoreQty })
				.where(eq(s.productVariant.id, variant.id));
			await tx.insert(s.inventoryLedger).values({
				variantId: variant.id,
				delta: restoreQty,
				reason: 'return',
				refType: 'order',
				refId: String(req.orderId),
				actorUserId
			});
		}
	});

	const [order] = await db.select().from(s.order).where(eq(s.order.id, req.orderId));
	if (
		order &&
		order.status !== 'returned' &&
		canTransitionOrder(order.status as OrderStatus, 'returned')
	) {
		await transitionOrder(req.orderId, 'returned', actorUserId, { returnRequestId });
	}
}