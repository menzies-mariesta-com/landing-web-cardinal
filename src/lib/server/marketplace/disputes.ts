import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq } from 'drizzle-orm';

export async function openDispute(input: {
	orderId: number;
	orderLineId?: number;
	organizationId: number;
	openedByUserId: string;
	subject: string;
	body: string;
}) {
	const [row] = await db
		.insert(s.organizationDispute)
		.values({
			orderId: input.orderId,
			orderLineId: input.orderLineId ?? null,
			organizationId: input.organizationId,
			openedByUserId: input.openedByUserId,
			subject: input.subject,
			body: input.body,
			status: 'open'
		})
		.returning();
	return row;
}

export async function listDisputesForBuyer(userId: string) {
	return db
		.select()
		.from(s.organizationDispute)
		.where(eq(s.organizationDispute.openedByUserId, userId))
		.orderBy(desc(s.organizationDispute.createdAt))
		.limit(100);
}

export async function listDisputesForOrganization(organizationId: number) {
	return db
		.select()
		.from(s.organizationDispute)
		.where(eq(s.organizationDispute.organizationId, organizationId))
		.orderBy(desc(s.organizationDispute.createdAt))
		.limit(100);
}

export async function sellerReplyToDispute(
	disputeId: number,
	organizationId: number,
	reply: string
) {
	await db
		.update(s.organizationDispute)
		.set({
			sellerReply: reply.trim(),
			status: 'seller_replied'
		})
		.where(
			and(
				eq(s.organizationDispute.id, disputeId),
				eq(s.organizationDispute.organizationId, organizationId)
			)
		);
}

export async function resolveDispute(disputeId: number) {
	await db
		.update(s.organizationDispute)
		.set({ status: 'resolved', resolvedAt: new Date() })
		.where(eq(s.organizationDispute.id, disputeId));
}