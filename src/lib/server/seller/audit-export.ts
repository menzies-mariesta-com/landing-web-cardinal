import { createHmac } from 'node:crypto';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';

export type OrganizationAuditBundle = {
	organizationId: number;
	generatedAt: string;
	orders: { id: number; orderNumber: string; status: string; createdAt: Date }[];
	disputes: { id: number; status: string; createdAt: Date }[];
	payouts: { id: number; amountCents: number; currency: string; createdAt: Date }[];
};

export async function buildOrganizationAuditBundle(organizationId: number): Promise<OrganizationAuditBundle> {
	const [orders, disputes, payouts] = await Promise.all([
		db
			.select({
				id: s.sellerFulfillment.id,
				orderNumber: s.order.orderNumber,
				status: s.sellerFulfillment.status,
				createdAt: s.sellerFulfillment.createdAt
			})
			.from(s.sellerFulfillment)
			.innerJoin(s.order, eq(s.order.id, s.sellerFulfillment.orderId))
			.where(eq(s.sellerFulfillment.organizationId, organizationId))
			.orderBy(desc(s.sellerFulfillment.createdAt))
			.limit(200),
		db
			.select({
				id: s.organizationDispute.id,
				status: s.organizationDispute.status,
				createdAt: s.organizationDispute.createdAt
			})
			.from(s.organizationDispute)
			.where(eq(s.organizationDispute.organizationId, organizationId))
			.orderBy(desc(s.organizationDispute.createdAt))
			.limit(100),
		db
			.select({
				id: s.payoutLedgerEntry.id,
				amountCents: s.payoutLedgerEntry.amountCents,
				currency: s.payoutLedgerEntry.currency,
				createdAt: s.payoutLedgerEntry.createdAt
			})
			.from(s.payoutLedgerEntry)
			.where(eq(s.payoutLedgerEntry.organizationId, organizationId))
			.orderBy(desc(s.payoutLedgerEntry.createdAt))
			.limit(200)
	]);

	return {
		organizationId,
		generatedAt: new Date().toISOString(),
		orders,
		disputes,
		payouts
	};
}

export function signAuditExport(bundle: OrganizationAuditBundle, secret: string): string {
	const body = JSON.stringify(bundle);
	const sig = createHmac('sha256', secret).update(body).digest('hex');
	return `${sig}.${body}`;
}

export function verifyAuditExport(signed: string, secret: string): OrganizationAuditBundle | null {
	const dot = signed.indexOf('.');
	if (dot < 1) return null;
	const sig = signed.slice(0, dot);
	const body = signed.slice(dot + 1);
	const expected = createHmac('sha256', secret).update(body).digest('hex');
	if (sig !== expected) return null;
	return JSON.parse(body) as OrganizationAuditBundle;
}