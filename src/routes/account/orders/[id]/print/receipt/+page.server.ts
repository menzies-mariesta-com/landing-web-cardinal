import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { PRINT_DOCUMENTS, resolvePrintProfile } from '#lib/print/registry.ts';
import { buildOrderPrintPayload } from '#lib/server/print/order-context.ts';
import { getOrderForUser } from '#lib/server/orders/index.ts';

export const load: PageServerLoad = async ({ params, parent, url }) => {
	const { user } = await parent();
	if (!user) throw error(401);
	const orderId = Number(params.id);
	const allowed = await getOrderForUser(orderId, user.id);
	if (!allowed) throw error(404);
	const payload = await buildOrderPrintPayload(orderId);
	if (!payload) throw error(404);
	const doc = PRINT_DOCUMENTS['order-receipt'];
	const profileId = resolvePrintProfile(doc, url.searchParams.get('profile'));
	return { doc, docId: 'order-receipt' as const, profileId, payload };
};