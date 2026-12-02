import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq, inArray } from 'drizzle-orm';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { approveReturnRequest } from '#lib/server/returns/approve.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'returns:view');
	const rows = await db.select().from(s.returnRequest).orderBy(desc(s.returnRequest.createdAt));
	if (rows.length === 0) return { returns: [] as const };

	const orderIds = [...new Set(rows.map((r) => r.orderId))];
	const orders = await db
		.select({ id: s.order.id, orderNumber: s.order.orderNumber })
		.from(s.order)
		.where(inArray(s.order.id, orderIds));
	const orderById = new Map(orders.map((o) => [o.id, o]));

	return {
		returns: rows.map((r) => ({
			...r,
			order: orderById.get(r.orderId) ?? null
		}))
	};
};

export const actions: Actions = {
	approve: async (event) => {
		await requireAdminPermission(event, 'returns:approve');
		const id = Number((await event.request.formData()).get('id'));
		try {
			await approveReturnRequest(id, event.locals.user!.id);
		} catch (e) {
			return { ok: false, message: e instanceof Error ? e.message : 'Approve failed' };
		}
		return { ok: true };
	},
	reject: async (event) => {
		await requireAdminPermission(event, 'returns:reject');
		const id = Number((await event.request.formData()).get('id'));
		await db.update(s.returnRequest).set({ status: 'rejected' }).where(eq(s.returnRequest.id, id));
		return { ok: true };
	}
};