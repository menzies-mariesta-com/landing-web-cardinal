import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { desc, eq, lt, sql } from 'drizzle-orm';

export async function recordAdminAudit(input: {
	actorUserId?: string | null;
	action: string;
	resource: string;
	resourceId?: string | number | null;
	detail?: Record<string, unknown>;
}) {
	await db.insert(s.adminAuditLog).values({
		actorUserId: input.actorUserId ?? null,
		action: input.action,
		resource: input.resource,
		resourceId: input.resourceId != null ? String(input.resourceId) : null,
		detail: input.detail ?? null
	});
}

export async function listAdminAuditLog(opts: { limit?: number; beforeId?: number } = {}) {
	const limit = opts.limit ?? 100;
	const conditions = opts.beforeId ? lt(s.adminAuditLog.id, opts.beforeId) : undefined;
	const rows = await db
		.select({
			id: s.adminAuditLog.id,
			actorUserId: s.adminAuditLog.actorUserId,
			actorName: s.user.name,
			actorEmail: s.user.email,
			action: s.adminAuditLog.action,
			resource: s.adminAuditLog.resource,
			resourceId: s.adminAuditLog.resourceId,
			detail: s.adminAuditLog.detail,
			createdAt: s.adminAuditLog.createdAt
		})
		.from(s.adminAuditLog)
		.leftJoin(s.user, eq(s.adminAuditLog.actorUserId, s.user.id))
		.where(conditions)
		.orderBy(desc(s.adminAuditLog.id))
		.limit(limit);
	return rows;
}

export async function auditLogStats() {
	const [{ count }] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(s.adminAuditLog);
	return { total: count ?? 0 };
}