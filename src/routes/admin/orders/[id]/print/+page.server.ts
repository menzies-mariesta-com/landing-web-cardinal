import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
import { buildOrderPrintPayload } from '#lib/server/print/order-context.ts';
import { orderPrintDocuments, ORDER_PRINT_PERMISSIONS } from '#lib/print/registry.ts';
import { requireAnyAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAnyAdminPermission(event, ORDER_PRINT_PERMISSIONS);
	const perms = [...((event.locals.adminPermissions ?? new Set()) as Set<AdminPermission>)];
	const orderId = Number(event.params.id);
	const payload = await buildOrderPrintPayload(orderId);
	if (!payload) throw error(404, 'Order not found');
	const documents = orderPrintDocuments('admin', perms);
	if (documents.length === 0) throw error(403, 'No print permissions for order documents');
	return { payload, documents };
};