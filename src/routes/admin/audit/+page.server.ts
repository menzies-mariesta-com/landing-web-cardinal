import type { PageServerLoad } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { auditLogStats, listAdminAuditLog } from '#lib/server/admin/audit.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'audit:view');
	const beforeId = Number(event.url.searchParams.get('before') ?? 0) || undefined;
	const entries = await listAdminAuditLog({ limit: 75, beforeId });
	const stats = await auditLogStats();
	return { entries, stats, nextBefore: entries.length ? entries[entries.length - 1].id : null };
};