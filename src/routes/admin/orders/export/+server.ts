import type { RequestHandler } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { buildOrdersExportCsv } from '#lib/server/admin/orders-export.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';

export const GET: RequestHandler = async (event) => {
	await requireAdminPermission(event, 'orders:view');
	const csv = await buildOrdersExportCsv();
	await recordAdminAudit({
		actorUserId: event.locals.user?.id,
		action: 'export',
		resource: 'orders',
		detail: { format: 'csv' }
	});
	return new Response(csv, {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': `attachment; filename="orders-export-${new Date().toISOString().slice(0, 10)}.csv"`
		}
	});
};