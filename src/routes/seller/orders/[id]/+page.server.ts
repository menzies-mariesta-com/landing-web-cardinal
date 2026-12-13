import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	getSellerFulfillmentDetail,
	shipSellerFulfillment
} from '#lib/server/marketplace/seller-ship.ts';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'orders:view');
	const { organization, sellerPermissions } = await parent();
	const { ctx } = await loadSellerPanelContext(event);
	const id = Number(event.params.id);
	const detail = await getSellerFulfillmentDetail(ctx.organization.id, id);
	if (!detail?.order) throw error(404, 'Not found');
	const payouts = await loadSellerPayoutSnapshot(organization.id);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	const remainingLines = detail.lines.filter((l) => l.qty > l.shippedQty).length;
	const shippedLines = detail.lines.length - remainingLines;
	return {
		...detail,
		stats: { remainingLines, shippedLines },
		payouts,
		permissions: { canExport: sellerPermissions.includes('orders:view'), canShip: sellerPermissions.includes('orders:ship') },
		shopQuery: shopQ,
		syncedAt: detail.fulfillment.createdAt.toISOString()
	};
};

export const actions: Actions = {
	ship: async (event) => {
		await requireSellerPermission(event, 'orders:ship');
		const { ctx } = await loadSellerPanelContext(event);
		const id = Number(event.params.id);
		const fd = await event.request.formData();
		const detail = await getSellerFulfillmentDetail(ctx.organization.id, id);
		if (!detail) return fail(404, { message: 'Not found' });
		const lines: { orderLineId: number; qty: number }[] = [];
		for (const line of detail.lines) {
			const remaining = line.qty - line.shippedQty;
			const qty = Number(fd.get(`ship_qty_${line.id}`) ?? remaining);
			if (qty > 0) lines.push({ orderLineId: line.id, qty });
		}
		try {
			await shipSellerFulfillment(
				ctx.organization.id,
				id,
				{
					lines,
					carrier: String(fd.get('carrier') ?? ''),
					trackingNumber: String(fd.get('tracking') ?? '')
				},
				event.locals.user!.id
			);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Ship failed' });
		}
		return { shipped: true };
	},
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'orders:view');
		const { ctx } = await loadSellerPanelContext(event);
		const id = Number(event.params.id);
		const detail = await getSellerFulfillmentDetail(ctx.organization.id, id);
		if (!detail) return fail(404, { message: 'Not found' });
		const lines = [
			'line_id,title,qty,shipped',
			...detail.lines.map((l) => [l.id, l.titleSnapshot.replace(/,/g, ' '), l.qty, l.shippedQty].join(','))
		];
		return { exportCsv: lines.join('\n'), filename: `fulfillment-${id}.csv` };
	},
	autosaveCarrier: async (event) => {
		await requireSellerPermission(event, 'orders:ship');
		const { ctx } = await loadSellerPanelContext(event);
		const id = Number(event.params.id);
		const fd = await event.request.formData();
		const [row] = await db
			.select()
			.from(s.sellerFulfillment)
			.where(eq(s.sellerFulfillment.id, id))
			.limit(1);
		if (!row || row.organizationId !== ctx.organization.id) return fail(404, { message: 'Not found' });
		const clientMs = Date.parse(String(fd.get('updatedAt') ?? ''));
		if (!Number.isNaN(clientMs) && row.createdAt.getTime() > clientMs) {
			return fail(409, { conflict: true, message: 'Order changed. Refresh.' });
		}
		return { saved: true, carrier: String(fd.get('carrier') ?? '') };
	},
	batchSelectMaxQty: async (event) => {
		await requireSellerPermission(event, 'orders:view');
		const id = Number(event.params.id);
		return { undoBatch: true, batchIds: [id], message: 'Quantities set to remaining (review before ship)' };
	},
	undoBatch: async () => ({ restored: true })
};