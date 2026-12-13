import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { loadSellerPayoutSnapshot } from './payout-snapshot.ts';

export async function loadSellerDashboardStats(organizationId: number) {
	const [[productCount], [openFulfillments], [lowStock], [openDisputes], [pendingMod]] = await Promise.all([
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(and(eq(s.product.organizationId, organizationId), eq(s.product.status, 'active'))),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.sellerFulfillment)
			.where(
				and(
					eq(s.sellerFulfillment.organizationId, organizationId),
					sql`${s.sellerFulfillment.status} in ('placed', 'processing')`
				)
			),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.productVariant)
			.innerJoin(s.product, eq(s.product.id, s.productVariant.productId))
			.where(
				and(
					eq(s.product.organizationId, organizationId),
					sql`${s.productVariant.stockQty} - ${s.productVariant.reservedQty} <= ${s.productVariant.lowStockThreshold}`
				)
			),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.organizationDispute)
			.where(
				and(
					eq(s.organizationDispute.organizationId, organizationId),
					sql`${s.organizationDispute.status} in ('open', 'seller_replied')`
				)
			),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(
				and(eq(s.product.organizationId, organizationId), eq(s.product.status, 'draft'))
			)
	]);

	const payouts = await loadSellerPayoutSnapshot(organizationId);

	return {
		products: productCount?.count ?? 0,
		openOrders: openFulfillments?.count ?? 0,
		lowStockSkus: lowStock?.count ?? 0,
		openDisputes: openDisputes?.count ?? 0,
		pendingModeration: pendingMod?.count ?? 0,
		payouts
	};
}