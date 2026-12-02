import type { RequestHandler } from './$types';
import { ALL_ADMIN_PERMISSIONS } from '#lib/domain/admin-permissions.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { getEffectiveAdminPermissions } from '#lib/server/admin/permissions.ts';
import type { CardinalRole } from '#lib/domain/enums.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const GET: RequestHandler = async (event) => {
	await requireAdminPermission(event, 'team:view');
	const members = await db
		.select({
			userId: s.staffGroupMember.userId,
			name: s.user.name,
			email: s.user.email,
			role: s.user.role
		})
		.from(s.staffGroupMember)
		.innerJoin(s.user, eq(s.staffGroupMember.userId, s.user.id));
	const userIds = [...new Set(members.map((m) => m.userId))];
	const header = ['email', 'name', 'role', ...ALL_ADMIN_PERMISSIONS];
	const lines = [header.join(',')];
	for (const userId of userIds) {
		const m = members.find((x) => x.userId === userId)!;
		const perms = await getEffectiveAdminPermissions(userId, m.role as CardinalRole);
		const cells = [
			m.email ?? '',
			m.name ?? '',
			m.role ?? '',
			...ALL_ADMIN_PERMISSIONS.map((p) => (perms.has(p) ? '1' : '0'))
		].map((c) => (/[",\n]/.test(c) ? `"${String(c).replace(/"/g, '""')}"` : String(c)));
		lines.push(cells.join(','));
	}
	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="staff-permissions-matrix.csv"'
		}
	});
};