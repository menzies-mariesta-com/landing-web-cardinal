import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	ADMIN_PERMISSION_MATRIX,
	MIXED_JOB_MESSAGE,
	type AdminPermission,
	permissionsMixJobs
} from '#lib/domain/admin-permissions.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { createTeamInvite, listPendingInvites, revokeInvite } from '#lib/server/admin/invites.ts';
import {
	getEffectiveAdminPermissions,
	groupUpdateMixesMembers,
	listStaffGroups,
	syncGroupPermissions
} from '#lib/server/admin/permissions.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import type { CardinalRole } from '#lib/domain/enums.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'team:view');
	const groups = await listStaffGroups();
	const invites = await listPendingInvites();
	const members = await db
		.select({
			groupId: s.staffGroupMember.groupId,
			groupSlug: s.staffGroup.slug,
			groupName: s.staffGroup.name,
			userId: s.staffGroupMember.userId,
			name: s.user.name,
			email: s.user.email,
			role: s.user.role
		})
		.from(s.staffGroupMember)
		.innerJoin(s.user, eq(s.staffGroupMember.userId, s.user.id))
		.innerJoin(s.staffGroup, eq(s.staffGroupMember.groupId, s.staffGroup.id));

	const userIds = [...new Set(members.map((m) => m.userId))];
	const staffEffective = await Promise.all(
		userIds.map(async (userId) => {
			const row = members.find((m) => m.userId === userId)!;
			const permissions = await getEffectiveAdminPermissions(userId, row.role as CardinalRole);
			return {
				userId,
				name: row.name,
				email: row.email,
				role: row.role,
				permissions: [...permissions].sort()
			};
		})
	);

	return { groups, invites, members, matrix: ADMIN_PERMISSION_MATRIX, staffEffective };
};

export const actions: Actions = {
	invite: async (event) => {
		await requireAdminPermission(event, 'team:invite');
		const fd = await event.request.formData();
		const email = String(fd.get('email') ?? '').trim();
		const groupId = Number(fd.get('groupId'));
		const message = String(fd.get('message') ?? '').trim();
		if (!email || !groupId) return fail(400, { message: 'Email and group required' });
		try {
			await createTeamInvite({
				email,
				groupIds: [groupId],
				invitedByUserId: event.locals.user!.id,
				message: message || undefined
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Invite failed' });
		}
		return { invited: true };
	},
	createGroup: async (event) => {
		await requireAdminPermission(event, 'team:manage_groups');
		const fd = await event.request.formData();
		const name = String(fd.get('name') ?? '').trim();
		const slug = String(fd.get('slug') ?? '')
			.trim()
			.toLowerCase()
			.replace(/\s+/g, '-');
		const permissions = fd.getAll('permissions').map(String) as AdminPermission[];
		if (!name || !slug) return fail(400, { message: 'Name and slug required' });
		if (permissionsMixJobs(permissions)) return fail(400, { message: MIXED_JOB_MESSAGE });
		const [group] = await db.insert(s.staffGroup).values({ name, slug, description: '' }).returning();
		await syncGroupPermissions(group.id, permissions);
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'create_group',
			resource: 'team',
			resourceId: group.id
		});
		return { created: true };
	},
	updateGroup: async (event) => {
		await requireAdminPermission(event, 'team:manage_groups');
		const fd = await event.request.formData();
		const groupId = Number(fd.get('groupId'));
		const permissions = fd.getAll('permissions').map(String) as AdminPermission[];
		if (!groupId) return fail(400, { message: 'Group required' });
		const [group] = await db.select().from(s.staffGroup).where(eq(s.staffGroup.id, groupId));
		if (!group) return fail(404, { message: 'Group not found' });
		if (group.isSystem) return fail(403, { message: 'System groups cannot be edited' });
		if (await groupUpdateMixesMembers(groupId, permissions)) return fail(400, { message: MIXED_JOB_MESSAGE });
		await syncGroupPermissions(groupId, permissions);
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'update_group',
			resource: 'team',
			resourceId: groupId,
			detail: { permissionCount: permissions.length }
		});
		return { updated: true };
	},
	revokeInvite: async (event) => {
		await requireAdminPermission(event, 'team:invite');
		const id = Number((await event.request.formData()).get('id'));
		if (!id) return fail(400);
		await revokeInvite(id);
		return { revoked: true };
	}
};