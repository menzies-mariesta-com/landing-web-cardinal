import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { canTransitionOrder } from '#lib/domain/order-machine.ts';
import type { OrderStatus, PaymentStatus } from '#lib/domain/enums.ts';
import { notifyOrderEvent } from '#lib/server/notifications/index.ts';
import { runOrderStatusSideEffects } from '#lib/server/orders/status-lifecycle.ts';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';

async function notifyOrderOwner(
	orderId: number,
	eventType: string,
	extra?: { body?: string }
) {
	const [order] = await db.select().from(s.order).where(eq(s.order.id, orderId));
	if (!order?.userId) return;
	await notifyOrderEvent(order.userId, orderId, order.orderNumber, eventType, extra);
}

export async function getOrderForUser(orderId: number, userId?: string, guestEmail?: string) {
	const [order] = await db.select().from(s.order).where(eq(s.order.id, orderId));
	if (!order) return null;
	if (userId && order.userId === userId) return order;
	if (!order.userId && guestEmail && order.guestEmail?.toLowerCase() === guestEmail.toLowerCase()) return order;
	return null;
}

export async function listOrdersForUser(userId: string) {
	return db.select().from(s.order).where(eq(s.order.userId, userId)).orderBy(desc(s.order.placedAt));
}

export async function listAllOrders(limit = 50) {
	return db.select().from(s.order).orderBy(desc(s.order.placedAt)).limit(limit);
}

export async function getOrderDetail(orderId: number) {
	const [order] = await db.select().from(s.order).where(eq(s.order.id, orderId));
	if (!order) return null;
	const lines = await db.select().from(s.orderLine).where(eq(s.orderLine.orderId, orderId));
	const events = await db
		.select()
		.from(s.orderEvent)
		.where(eq(s.orderEvent.orderId, orderId))
		.orderBy(s.orderEvent.createdAt);

	const shipments = await db
		.select()
		.from(s.shipment)
		.where(eq(s.shipment.orderId, orderId))
		.orderBy(s.shipment.shippedAt);

	const shipmentLines =
		shipments.length > 0
			? await db
					.select()
					.from(s.shipmentLine)
					.where(inArray(s.shipmentLine.shipmentId, shipments.map((sh) => sh.id)))
			: [];

	const shipmentsWithLines = shipments.map((sh) => ({
		...sh,
		lines: shipmentLines.filter((sl) => sl.shipmentId === sh.id)
	}));

	const shipment = shipments[0] ?? null;

	return { order, lines, events, shipment, shipments: shipmentsWithLines };
}

async function shipInventoryForLines(
	tx: Pick<typeof db, 'select' | 'update' | 'insert'>,
	orderId: number,
	items: { orderLineId: number; qty: number }[],
	actorUserId?: string
) {
	for (const item of items) {
		const [line] = await tx.select().from(s.orderLine).where(eq(s.orderLine.id, item.orderLineId));
		if (!line || line.orderId !== orderId) throw new Error('Invalid line');
		if (item.qty < 1) throw new Error('Invalid qty');
		const remaining = line.qty - line.shippedQty;
		if (item.qty > remaining) throw new Error('Cannot ship more than remaining qty');

		const [variant] = await tx
			.select()
			.from(s.productVariant)
			.where(eq(s.productVariant.id, line.variantId));
		if (!variant) throw new Error('Variant missing');

		await tx
			.update(s.productVariant)
			.set({
				stockQty: variant.stockQty - item.qty,
				reservedQty: Math.max(0, variant.reservedQty - item.qty)
			})
			.where(eq(s.productVariant.id, variant.id));

		await tx
			.update(s.orderLine)
			.set({ shippedQty: line.shippedQty + item.qty })
			.where(eq(s.orderLine.id, line.id));

		await tx.insert(s.inventoryLedger).values({
			variantId: variant.id,
			delta: -item.qty,
			reason: 'ship',
			refType: 'order',
			refId: String(orderId),
			actorUserId
		});
	}
}

export async function createPartialShipment(
	orderId: number,
	input: {
		lines: { orderLineId: number; qty: number }[];
		carrier: string;
		trackingNumber: string;
		label?: string;
	},
	actorUserId: string
) {
	if (input.lines.length === 0) throw new Error('Select at least one line to ship');

	let fullyShipped = false;
	let statusShipped = false;
	let shippedRecipient: {
		orderId: number;
		orderNumber: string;
		userId: string | null;
		guestEmail: string | null;
	} | null = null;

	await db.transaction(async (tx) => {
		const [order] = await tx.select().from(s.order).where(eq(s.order.id, orderId));
		if (!order) throw new Error('Order not found');
		if (order.status === 'cancelled') throw new Error('Order is cancelled');

		await shipInventoryForLines(tx, orderId, input.lines, actorUserId);

		const existingShipments = await tx.select().from(s.shipment).where(eq(s.shipment.orderId, orderId));
		const [shipment] = await tx
			.insert(s.shipment)
			.values({
				orderId,
				carrier: input.carrier,
				trackingNumber: input.trackingNumber,
				label: input.label ?? `Shipment ${existingShipments.length + 1}`,
				shippedAt: new Date()
			})
			.returning();

		for (const line of input.lines) {
			await tx.insert(s.shipmentLine).values({
				shipmentId: shipment.id,
				orderLineId: line.orderLineId,
				qty: line.qty
			});
		}

		const orderLines = await tx.select().from(s.orderLine).where(eq(s.orderLine.orderId, orderId));
		const partiallyShipped = orderLines.some((l) => l.shippedQty > 0);

		fullyShipped = orderLines.every((l) => l.shippedQty >= l.qty);

		if (fullyShipped && canTransitionOrder(order.status as OrderStatus, 'shipped')) {
			await tx.update(s.order).set({ status: 'shipped' }).where(eq(s.order.id, orderId));
			statusShipped = true;
			shippedRecipient = {
				orderId: order.id,
				orderNumber: order.orderNumber,
				userId: order.userId,
				guestEmail: order.guestEmail
			};
			await tx.insert(s.orderEvent).values({
				orderId,
				type: 'shipped',
				actorUserId,
				payload: { carrier: input.carrier, trackingNumber: input.trackingNumber, split: orderLines.length > 1 }
			});
		} else if (partiallyShipped && order.status !== 'processing' && order.status !== 'shipped') {
			if (canTransitionOrder(order.status as OrderStatus, 'processing')) {
				await tx.update(s.order).set({ status: 'processing' }).where(eq(s.order.id, orderId));
				await tx.insert(s.orderEvent).values({
					orderId,
					type: 'processing',
					actorUserId,
					payload: { partialShipment: true }
				});
			}
		}

		await tx.insert(s.orderEvent).values({
			orderId,
			type: 'partial_ship',
			actorUserId,
			payload: {
				shipmentId: shipment.id,
				carrier: input.carrier,
				trackingNumber: input.trackingNumber,
				lines: input.lines
			}
		});
	});

	const trackingBody = input.trackingNumber
		? `Tracking ${input.carrier}: ${input.trackingNumber}`
		: undefined;
	if (!fullyShipped) {
		await notifyOrderOwner(orderId, 'partial_ship', { body: trackingBody });
	}
	if (statusShipped && shippedRecipient) {
		await runOrderStatusSideEffects(shippedRecipient, 'shipped', {
			tracking: input.trackingNumber,
			body: trackingBody
		});
	}
}

export async function transitionOrder(
	orderId: number,
	to: OrderStatus,
	actorUserId?: string,
	payload?: Record<string, unknown>
) {
	let recipient: {
		orderId: number;
		orderNumber: string;
		userId: string | null;
		guestEmail: string | null;
	} | null = null;

	await db.transaction(async (tx) => {
		const [order] = await tx.select().from(s.order).where(eq(s.order.id, orderId));
		if (!order) throw new Error('Order not found');
		if (!canTransitionOrder(order.status as OrderStatus, to)) {
			throw new Error(`Cannot transition ${order.status} → ${to}`);
		}

		await tx.update(s.order).set({ status: to }).where(eq(s.order.id, orderId));

		if (to === 'shipped') {
			const lines = await tx.select().from(s.orderLine).where(eq(s.orderLine.orderId, orderId));
			const toShip = lines
				.filter((l) => l.shippedQty < l.qty)
				.map((l) => ({ orderLineId: l.id, qty: l.qty - l.shippedQty }));
			if (toShip.length) {
				await shipInventoryForLines(tx, orderId, toShip, actorUserId);
			}
		}

		if (to === 'cancelled') {
			const lines = await tx.select().from(s.orderLine).where(eq(s.orderLine.orderId, orderId));
			for (const line of lines) {
				const release = line.qty - line.shippedQty;
				if (release <= 0) continue;
				const [variant] = await tx
					.select()
					.from(s.productVariant)
					.where(eq(s.productVariant.id, line.variantId));
				if (!variant) continue;
				await tx
					.update(s.productVariant)
					.set({ reservedQty: Math.max(0, variant.reservedQty - release) })
					.where(eq(s.productVariant.id, variant.id));
				await tx.insert(s.inventoryLedger).values({
					variantId: variant.id,
					delta: 0,
					reason: 'release_reserve',
					refType: 'order',
					refId: String(orderId),
					actorUserId
				});
			}
		}

		await tx.insert(s.orderEvent).values({
			orderId,
			type: to,
			actorUserId,
			payload
		});

		recipient = {
			orderId: order.id,
			orderNumber: order.orderNumber,
			userId: order.userId,
			guestEmail: order.guestEmail
		};
	});

	if (recipient) {
		await runOrderStatusSideEffects(
			recipient,
			to,
			payload?.body ? { body: String(payload.body) } : undefined
		);
	}
}

export async function confirmPayment(orderId: number, actorUserId: string, status: PaymentStatus) {
	const [order] = await db.select().from(s.order).where(eq(s.order.id, orderId));
	if (!order) throw new Error('Order not found');
	await db.update(s.order).set({ paymentStatus: status }).where(eq(s.order.id, orderId));
	await db.insert(s.orderEvent).values({
		orderId,
		type: 'payment_confirmed',
		actorUserId,
		payload: { paymentStatus: status }
	});
	await notifyOrderOwner(orderId, 'payment_confirmed');
	if (order.status === 'pending_confirmation') {
		await transitionOrder(orderId, 'confirmed', actorUserId);
	}
}

export async function setShipment(orderId: number, carrier: string, trackingNumber: string, actorUserId: string) {
	const detail = await getOrderDetail(orderId);
	if (!detail) throw new Error('Order not found');
	const lines = detail.lines
		.filter((l) => l.shippedQty < l.qty)
		.map((l) => ({ orderLineId: l.id, qty: l.qty - l.shippedQty }));
	await createPartialShipment(
		orderId,
		{ lines, carrier, trackingNumber, label: 'Full shipment' },
		actorUserId
	);
}

export async function dashboardStats() {
	const [{ revenue }] = await db
		.select({
			revenue: sql<number>`coalesce(sum(total_cents),0)::int`
		})
		.from(s.order)
		.where(sql`status not in ('cancelled')`);

	const [{ pendingOrders }] = await db
		.select({ pendingOrders: sql<number>`count(*)::int` })
		.from(s.order)
		.where(eq(s.order.status, 'pending_confirmation'));

	const [{ pendingReviews }] = await db
		.select({ pendingReviews: sql<number>`count(*)::int` })
		.from(s.review)
		.where(eq(s.review.status, 'pending'));

	const [{ lowStock }] = await db
		.select({ lowStock: sql<number>`count(*)::int` })
		.from(s.productVariant)
		.where(sql`stock_qty - reserved_qty <= low_stock_threshold`);

	return { revenue, pendingOrders, pendingReviews, lowStock };
}