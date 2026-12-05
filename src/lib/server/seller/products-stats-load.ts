import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { loadSellerPayoutSnapshot } from './payout-snapshot.ts';

export async function loadSellerProductsStats(organizationId: number) {
	const [[total], [draft], [active], [archived], [lowStock]] = await Promise.all([
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(eq(s.product.organizationId, organizationId)),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(and(eq(s.product.organizationId, organizationId), eq(s.product.status, 'draft'))),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(and(eq(s.product.organizationId, organizationId), eq(s.product.status, 'active'))),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.product)
			.where(and(eq(s.product.organizationId, organizationId), eq(s.product.status, 'archived'))),
		db
			.select({ count: sql<number>`count(*)::int` })
			.from(s.productVariant)
			.innerJoin(s.product, eq(s.product.id, s.productVariant.productId))
			.where(
				and(
					eq(s.product.organizationId, organizationId),
					sql`${s.productVariant.stockQty} - ${s.productVariant.reservedQty} <= ${s.productVariant.lowStockThreshold}`
				)
			)
	]);

	const payouts = await loadSellerPayoutSnapshot(organizationId);

	return {
		stats: {
			total: total?.count ?? 0,
			draft: draft?.count ?? 0,
			active: active?.count ?? 0,
			archived: archived?.count ?? 0,
			lowStock: lowStock?.count ?? 0
		},
		payouts
	};
}