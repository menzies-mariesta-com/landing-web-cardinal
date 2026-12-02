import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, isNull } from 'drizzle-orm';

export async function createUserNotification(input: {
	userId: string;
	kind: string;
	title: string;
	body?: string;
	href?: string;
	dedupeKey?: string;
}) {
	if (input.dedupeKey) {
		const [existing] = await db
			.select({ id: s.userNotification.id })
			.from(s.userNotification)
			.where(eq(s.userNotification.dedupeKey, input.dedupeKey));
		if (existing) return existing.id;
	}
	const [row] = await db
		.insert(s.userNotification)
		.values({
			userId: input.userId,
			kind: input.kind,
			title: input.title,
			body: input.body ?? null,
			href: input.href ?? null,
			dedupeKey: input.dedupeKey ?? null
		})
		.returning({ id: s.userNotification.id });
	return row.id;
}

export async function listNotificationsForUser(userId: string, limit = 50) {
	return db
		.select()
		.from(s.userNotification)
		.where(eq(s.userNotification.userId, userId))
		.orderBy(desc(s.userNotification.createdAt))
		.limit(limit);
}

export async function unreadNotificationCount(userId: string): Promise<number> {
	const rows = await db
		.select({ id: s.userNotification.id })
		.from(s.userNotification)
		.where(and(eq(s.userNotification.userId, userId), isNull(s.userNotification.readAt)));
	return rows.length;
}

export async function markNotificationRead(userId: string, notificationId: number) {
	await db
		.update(s.userNotification)
		.set({ readAt: new Date() })
		.where(and(eq(s.userNotification.id, notificationId), eq(s.userNotification.userId, userId)));
}

export async function markAllNotificationsRead(userId: string) {
	await db
		.update(s.userNotification)
		.set({ readAt: new Date() })
		.where(and(eq(s.userNotification.userId, userId), isNull(s.userNotification.readAt)));
}

export async function notifyOrderEvent(
	userId: string,
	orderId: number,
	orderNumber: string,
	eventType: string,
	extra?: { body?: string }
) {
	const titles: Record<string, string> = {
		shipped: `Order ${orderNumber} shipped`,
		delivered: `Order ${orderNumber} delivered`,
		completed: `Order ${orderNumber} completed`,
		processing: `Order ${orderNumber} is being prepared`,
		cancelled: `Order ${orderNumber} cancelled`,
		payment_confirmed: `Payment confirmed for ${orderNumber}`,
		partial_ship: `Part of order ${orderNumber} shipped`
	};
	const title = titles[eventType] ?? `Order ${orderNumber} updated`;
	await createUserNotification({
		userId,
		kind: 'order',
		title,
		body: extra?.body,
		href: `/account/orders/${orderId}`,
		dedupeKey: `order:${orderId}:${eventType}`
	});
}