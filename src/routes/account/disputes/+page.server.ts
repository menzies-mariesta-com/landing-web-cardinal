import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listDisputesForBuyer, openDispute } from '#lib/server/marketplace/disputes.ts';
import { getOrderForUser } from '#lib/server/orders/index.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	const user = event.locals.user;
	if (!user) return { disputes: [] };
	const disputes = await listDisputesForBuyer(user.id);
	return { disputes };
};

export const actions: Actions = {
	open: async (event) => {
		const user = event.locals.user;
		if (!user) return fail(401, { message: 'Sign in required' });
		const fd = await event.request.formData();
		const orderId = Number(fd.get('orderId'));
		const organizationId = Number(fd.get('organizationId'));
		const subject = String(fd.get('subject') ?? '').trim();
		const body = String(fd.get('body') ?? '').trim();
		if (!subject || !body) return fail(400, { message: 'Subject and details required' });
		const allowed = await getOrderForUser(orderId, user.id);
		if (!allowed) return fail(404, { message: 'Order not found' });
		const [line] = await db
			.select()
			.from(s.orderLine)
			.where(and(eq(s.orderLine.orderId, orderId), eq(s.orderLine.organizationId, organizationId)))
			.limit(1);
		if (!line) return fail(400, { message: 'Seller not on this order' });
		await openDispute({
			orderId,
			orderLineId: line.id,
			organizationId,
			openedByUserId: user.id,
			subject,
			body
		});
		return { opened: true };
	}
};