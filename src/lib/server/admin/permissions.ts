import {
	ALL_ADMIN_PERMISSIONS,
	OWNER_GROUP_SLUG,
	type AdminPermission,
	parseAdminPermission
} from '#lib/domain/admin-permissions.ts';
import type { CardinalRole } from '#lib/domain/enums.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';

export async function ensureOwnerGroup(): Promise<number> {
	const [existing] = await db.select().from(s.staffGroup).where(eq(s.staffGroup.slug, OWNER_GROUP_SLUG));
	if (existing) {
		await syncGroupPermissions(existing.id, ALL_ADMIN_PERMISSIONS);
		return existing.id;
	}
	const [created] = await db
		.insert(s.staffGroup)
		.values({
			slug: OWNER_GROUP_SLUG,
			name: 'Store owners',
			description: 'Full admin access including team invites.',
			isSystem: 1
		})
		.returning();
	await syncGroupPermissions(created.id, ALL_ADMIN_PERMISSIONS);
	return created.id;
}

export async function syncGroupPermissions(groupId: number, permissions: AdminPermission[]) {
	const valid = permissions.filter((p) => parseAdminPermission(p));
	const current = await db.select().from(s.staffGroupPermission).where(eq(s.staffGroupPermission.groupId, groupId));
	const currentSet = new Set(current.map((r) => r.permission));
	for (const p of valid) {
		if (!currentSet.has(p)) await db.insert(s.staffGroupPermission).values({ groupId, permission: p });
	}
	for (const row of current) {
		if (!valid.includes(row.permission as AdminPermission)) {
			await db.delete(s.staffGroupPermission).where(eq(s.staffGroupPermission.id, row.id));
		}
	}
}

export async function assignUserToGroup(userId: string, groupId: number) {
	const has = await db
		.select()
		.from(s.staffGroupMember)
		.where(eq(s.staffGroupMember.userId, userId));
	if (has.some((m) => m.groupId === groupId)) return;
	await db.insert(s.staffGroupMember).values({ userId, groupId });
}

export async function ensureUserInOwnerGroup(userId: string) {
	const ownerId = await ensureOwnerGroup();
	await assignUserToGroup(userId, ownerId);
}

export async function getEffectiveAdminPermissions(
	userId: string,
	_role: CardinalRole
): Promise<Set<AdminPermission>> {
	const memberships = await db
		.select({ groupId: s.staffGroupMember.groupId })
		.from(s.staffGroupMember)
		.where(eq(s.staffGroupMember.userId, userId));
	if (!memberships.length) return new Set();

	const groupIds = memberships.map((m) => m.groupId);
	const rows = await db
		.select({ permission: s.staffGroupPermission.permission })
		.from(s.staffGroupPermission)
		.where(inArray(s.staffGroupPermission.groupId, groupIds));

	const out = new Set<AdminPermission>();
	for (const row of rows) {
		if (parseAdminPermission(row.permission)) out.add(row.permission as AdminPermission);
	}
	return out;
}

export function permissionSetHas(permissions: Set<AdminPermission>, required: AdminPermission): boolean {
	return permissions.has(required);
}

export async function listStaffGroups() {
	const groups = await db.select().from(s.staffGroup).orderBy(s.staffGroup.name);
	const perms = await db.select().from(s.staffGroupPermission);
	const members = await db.select().from(s.staffGroupMember);
	return groups.map((g) => ({
		...g,
		permissions: perms.filter((p) => p.groupId === g.id).map((p) => p.permission),
		memberCount: members.filter((m) => m.groupId === g.id).length
	}));
}