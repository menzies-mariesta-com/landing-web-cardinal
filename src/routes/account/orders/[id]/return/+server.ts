import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { storeReturnIneligibleReason } from '#lib/domain/policies.ts';
import { getOrderDetail, getOrderForUser } from '#lib/server/orders/index.ts';
import { deliveredAtFromEvents } from '#lib/server/orders/delivery.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';

export const POST: RequestHandler = async ({ params, locals, request }) => {
	if (!locals.user) throw error(401);
	const orderId = Number(params.id);
	if (!(await getOrderForUser(orderId, locals.user.id))) throw error(404);

	const detail = await getOrderDetail(orderId);
	const deliveredAt = detail ? deliveredAtFromEvents(detail.events) : null;
	const ineligible = storeReturnIneligibleReason(deliveredAt);
	if (ineligible) throw error(400, ineligible);

	const fd = await request.formData();
	await db.insert(s.returnRequest).values({
		orderId,
		userId: locals.user.id,
		reason: String(fd.get('reason') ?? 'Return requested')
	});
	throw redirect(303, `/account/orders/${orderId}`);
};