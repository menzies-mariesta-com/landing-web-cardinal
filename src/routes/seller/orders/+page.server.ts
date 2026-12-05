import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import { loadSellerOrdersUxStats } from '#lib/server/seller/orders-stats-load.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';

function csvEscape(v: string) {
	if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
	return v;
}

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'orders:view');
	const { organization, sellerPermissions } = await parent();
	const [stats, payouts, fulfillments] = await Promise.all([
		loadSellerOrdersUxStats(organization.id),
		loadSellerPayoutSnapshot(organization.id),
		db
			.select()
			.from(s.sellerFulfillment)
			.where(eq(s.sellerFulfillment.organizationId, organization.id))
			.orderBy(desc(s.sellerFulfillment.createdAt))
			.limit(100)
	]);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats,
		payouts,
		permissions: { canExport: sellerPermissions.includes('orders:view'), canShip: sellerPermissions.includes('orders:ship') },
		shopQuery: shopQ,
		fulfillments
	};
};

export const actions: Actions = {
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'orders:view');
		const { ctx } = await loadSellerPanelContext(event);
		const rows = await db
			.select()
			.from(s.sellerFulfillment)
			.where(eq(s.sellerFulfillment.organizationId, ctx.organization.id))
			.limit(500);
		const lines = [
			'fulfillment_id,order_id,status,subtotal_cents',
			...rows.map((r) => [r.id, r.orderId, r.status, r.subtotalCents].join(','))
		];
		return { exportCsv: lines.join('\n'), filename: `cardinal-orders-${ctx.organization.slug}.csv` };
	},
	batchProcessing: async (event) => {
		await requireSellerPermission(event, 'orders:ship');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('fulfillmentId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		if (!ids.length) return fail(400, { message: 'No orders selected' });
		await db
			.update(s.sellerFulfillment)
			.set({ status: 'processing' })
			.where(
				and(
					eq(s.sellerFulfillment.organizationId, ctx.organization.id),
					inArray(s.sellerFulfillment.id, ids),
					eq(s.sellerFulfillment.status, 'placed')
				)
			);
		return { undoBatch: true, batchIds: ids };
	},
	undoBatch: async (event) => {
		await requireSellerPermission(event, 'orders:ship');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('fulfillmentId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		await db
			.update(s.sellerFulfillment)
			.set({ status: 'placed' })
			.where(
				and(eq(s.sellerFulfillment.organizationId, ctx.organization.id), inArray(s.sellerFulfillment.id, ids))
			);
		return { restored: true };
	},

};