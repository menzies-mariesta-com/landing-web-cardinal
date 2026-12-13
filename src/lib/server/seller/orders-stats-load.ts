import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import type { SellerOrdersUxStats } from '#lib/domain/seller-route-ux.ts';

export async function loadSellerOrdersUxStats(organizationId: number): Promise<SellerOrdersUxStats> {
	const rows = await db
		.select({
			status: s.sellerFulfillment.status,
			count: sql<number>`count(*)::int`
		})
		.from(s.sellerFulfillment)
		.where(eq(s.sellerFulfillment.organizationId, organizationId))
		.groupBy(s.sellerFulfillment.status);

	const byStatus = Object.fromEntries(rows.map((r) => [r.status, r.count])) as Record<string, number>;
	const open = byStatus.placed ?? 0;
	const processing = byStatus.processing ?? 0;
	const shipped = (byStatus.shipped ?? 0) + (byStatus.delivered ?? 0);
	const total = rows.reduce((n, r) => n + r.count, 0);
	return { total, open, processing, shipped };
}