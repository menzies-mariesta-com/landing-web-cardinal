import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	PRINT_DOCUMENTS,
	parsePrintDocumentId,
	resolvePrintProfile
} from '#lib/print/registry.ts';
import { buildOrderPrintPayload } from '#lib/server/print/order-context.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	const docId = parsePrintDocumentId(event.params.doc);
	if (!docId) throw error(404, 'Unknown print document');
	const def = PRINT_DOCUMENTS[docId];
	if (def.scope !== 'order') throw error(404, 'Not an order document');
	await requireAdminPermission(event, def.adminPermission);
	const orderId = Number(event.params.id);
	const payload = await buildOrderPrintPayload(orderId);
	if (!payload) throw error(404, 'Order not found');
	const profileId = resolvePrintProfile(def, event.url.searchParams.get('profile'));
	return { doc: def, docId, profileId, payload };
};