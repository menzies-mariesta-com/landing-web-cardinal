import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { loadSellerDashboardStats } from '#lib/server/seller/dashboard-load.ts';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'dashboard:view');
	const { organization, sellerPermissions } = await parent();
	const stats = await loadSellerDashboardStats(organization.id);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats: {
			products: stats.products,
			openOrders: stats.openOrders,
			lowStockSkus: stats.lowStockSkus,
			openDisputes: stats.openDisputes,
			pendingModeration: stats.pendingModeration
		},
		payouts: stats.payouts,
		permissions: {
			canExport: sellerPermissions.includes('orders:view'),
			canViewPayouts: sellerPermissions.includes('payouts:view')
		},
		shopQuery: shopQ
	};
};

function csvEscape(v: string) {
	if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
	return v;
}

export const actions: Actions = {
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'orders:view');
		const { ctx } = await loadSellerPanelContext(event);
		const organization = ctx.organization;
		const fulfillments = await db
			.select({
				id: s.sellerFulfillment.id,
				status: s.sellerFulfillment.status,
				orderNumber: s.order.orderNumber
			})
			.from(s.sellerFulfillment)
			.innerJoin(s.order, eq(s.order.id, s.sellerFulfillment.orderId))
			.where(eq(s.sellerFulfillment.organizationId, organization.id))
			.limit(500);
		const lines = ['fulfillment_id,order_number,status', ...fulfillments.map((r) =>
			[r.id, csvEscape(r.orderNumber), r.status].join(',')
		)];
		return {
			exportCsv: lines.join('\n'),
			filename: `cardinal-seller-orders-${organization.slug}.csv`
		};
	}
};