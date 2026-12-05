import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	listDisputesForOrganization,
	sellerReplyToDispute
} from '#lib/server/marketplace/disputes.ts';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, inArray } from 'drizzle-orm';
import { parseStaleUpdatedAt } from '#lib/domain/seller-route-ux.ts';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'disputes:view');
	const { organization, sellerPermissions } = await parent();
	const { ctx } = await loadSellerPanelContext(event);
	const [disputes, payouts] = await Promise.all([
		listDisputesForOrganization(ctx.organization.id),
		loadSellerPayoutSnapshot(organization.id)
	]);
	const open = disputes.filter((d) => d.status === 'open').length;
	const replied = disputes.filter((d) => d.status === 'seller_replied').length;
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats: { open, replied, total: disputes.length },
		payouts,
		permissions: {
			canExport: sellerPermissions.includes('disputes:view'),
			canReply: sellerPermissions.includes('disputes:reply')
		},
		shopQuery: shopQ,
		disputes
	};
};

export const actions: Actions = {
	reply: async (event) => {
		await requireSellerPermission(event, 'disputes:reply');
		const { ctx } = await loadSellerPanelContext(event);
		const fd = await event.request.formData();
		const disputeId = Number(fd.get('disputeId'));
		let reply = String(fd.get('reply') ?? '').trim();
		if (reply.startsWith('__draft__:')) reply = reply.slice('__draft__:'.length);
		if (!reply) return fail(400, { message: 'Reply required' });
		await sellerReplyToDispute(disputeId, ctx.organization.id, reply);
		return { replied: true };
	},
	autosaveDraft: async (event) => {
		await requireSellerPermission(event, 'disputes:reply');
		const { ctx } = await loadSellerPanelContext(event);
		const fd = await event.request.formData();
		const disputeId = Number(fd.get('disputeId'));
		const draft = String(fd.get('reply') ?? '').slice(0, 4000);
		const [row] = await db
			.select()
			.from(s.organizationDispute)
			.where(
				and(
					eq(s.organizationDispute.id, disputeId),
					eq(s.organizationDispute.organizationId, ctx.organization.id)
				)
			)
			.limit(1);
		if (!row) return fail(404, { message: 'Not found' });
		if (parseStaleUpdatedAt(String(fd.get('updatedAt') ?? ''), row.createdAt)) {
			return fail(409, { conflict: true, message: 'Dispute updated elsewhere.' });
		}
		await db
			.update(s.organizationDispute)
			.set({ sellerReply: draft ? `__draft__:${draft}` : null })
			.where(eq(s.organizationDispute.id, disputeId));
		return { saved: true };
	},
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'disputes:view');
		const { ctx } = await loadSellerPanelContext(event);
		const disputes = await listDisputesForOrganization(ctx.organization.id);
		const lines = [
			'dispute_id,order_id,status,subject',
			...disputes.map((d) => [d.id, d.orderId, d.status, d.subject.replace(/,/g, ' ')].join(','))
		];
		return { exportCsv: lines.join('\n'), filename: `cardinal-disputes-${ctx.organization.slug}.csv` };
	},
	batchAcknowledge: async (event) => {
		await requireSellerPermission(event, 'disputes:reply');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('disputeId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		if (!ids.length) return fail(400, { message: 'None selected' });
		return { undoBatch: true, batchIds: ids, message: 'Flagged for reply (open disputes)' };
	},
	undoBatch: async (event) => {
		await requireSellerPermission(event, 'disputes:reply');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('disputeId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		await db
			.update(s.organizationDispute)
			.set({ status: 'open' })
			.where(
				and(eq(s.organizationDispute.organizationId, ctx.organization.id), inArray(s.organizationDispute.id, ids))
			);
		return { restored: true };
	}
};