import type { PageServerLoad } from './$types';
import { SELLER_GROUP_SLUG } from '#lib/domain/admin-permissions.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { dashboardStats, listAllOrders } from '#lib/server/orders/index.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq, sql } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'dashboard:view');
	const [stats, recentOrders, lowStock] = await Promise.all([
		dashboardStats(),
		listAllOrders(8),
		db
			.select({
				title: s.product.title,
				slug: s.product.slug,
				sku: s.productVariant.sku,
				qty: s.productVariant.stockQty,
				threshold: s.productVariant.lowStockThreshold
			})
			.from(s.productVariant)
			.innerJoin(s.product, eq(s.productVariant.productId, s.product.id))
			.where(sql`${s.productVariant.stockQty} - ${s.productVariant.reservedQty} <= ${s.productVariant.lowStockThreshold}`)
			.orderBy(s.productVariant.stockQty)
			.limit(8)
	]);

	const [{ productCount }] = await db
		.select({ productCount: sql<number>`count(*)::int` })
		.from(s.product)
		.where(eq(s.product.status, 'active'));

	const [sellerRow] = await db
		.select({ sellerCount: sql<number>`count(distinct ${s.staffGroupMember.userId})::int` })
		.from(s.staffGroupMember)
		.innerJoin(s.staffGroup, eq(s.staffGroup.id, s.staffGroupMember.groupId))
		.where(eq(s.staffGroup.slug, SELLER_GROUP_SLUG));

	return {
		stats,
		recentOrders,
		lowStock,
		productCount: Number(productCount ?? 0),
		sellerCount: Number(sellerRow?.sellerCount ?? 0)
	};
};