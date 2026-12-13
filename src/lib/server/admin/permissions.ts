import {
	ADMIN_GROUP_DESCRIPTION,
	ADMIN_GROUP_NAME,
	MIXED_JOB_MESSAGE,
	OWNER_GROUP_SLUG,
	PLATFORM_ADMIN_PERMISSIONS,
	SELLER_GROUP_DESCRIPTION,
	SELLER_GROUP_NAME,
	SELLER_GROUP_SLUG,
	SELLER_PERMISSIONS,
	type AdminPermission,
	parseAdminPermission,
	permissionsMixJobs
} from '#lib/domain/admin-permissions.ts';
import type { CardinalRole } from '#lib/domain/enums.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';

async function ensureSystemGroup(
	slug: string,
	name: string,
	description: string,
	permissions: AdminPermission[]
): Promise<number> {
	const [existing] = await db.select().from(s.staffGroup).where(eq(s.staffGroup.slug, slug));
	if (existing) {
		await db
			.update(s.staffGroup)
			.set({ name, description, isSystem: 1 })
			.where(eq(s.staffGroup.id, existing.id));
		await syncGroupPermissions(existing.id, permissions);
		return existing.id;
	}
	const [created] = await db
		.insert(s.staffGroup)
		.values({ slug, name, description, isSystem: 1 })
		.returning();
	await syncGroupPermissions(created.id, permissions);
	return created.id;
}

export async function ensureOwnerGroup(): Promise<number> {
	return ensureSystemGroup(OWNER_GROUP_SLUG, ADMIN_GROUP_NAME, ADMIN_GROUP_DESCRIPTION, PLATFORM_ADMIN_PERMISSIONS);
}

export async function ensureSellerGroup(): Promise<number> {
	return ensureSystemGroup(SELLER_GROUP_SLUG, SELLER_GROUP_NAME, SELLER_GROUP_DESCRIPTION, SELLER_PERMISSIONS);
}

export async function syncGroupPermissions(groupId: number, permissions: AdminPermission[]) {
	if (permissionsMixJobs(permissions)) throw new Error(MIXED_JOB_MESSAGE);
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

	const current = await getEffectiveAdminPermissions(userId, 'staff');
	const incoming = await db
		.select({ permission: s.staffGroupPermission.permission })
		.from(s.staffGroupPermission)
		.where(eq(s.staffGroupPermission.groupId, groupId));
	if (permissionsMixJobs([...current, ...incoming.map((row) => row.permission)])) {
		throw new Error(MIXED_JOB_MESSAGE);
	}

	await db.insert(s.staffGroupMember).values({ userId, groupId });
}

/** True when saving this list would let a current member both manage sellers and operate the catalog. */
export async function groupUpdateMixesMembers(groupId: number, next: AdminPermission[]): Promise<boolean> {
	if (permissionsMixJobs(next)) return true;
	const currentRows = await db
		.select({ permission: s.staffGroupPermission.permission })
		.from(s.staffGroupPermission)
		.where(eq(s.staffGroupPermission.groupId, groupId));
	const current = new Set(currentRows.map((row) => row.permission));
	const members = await db
		.select({ userId: s.staffGroupMember.userId })
		.from(s.staffGroupMember)
		.where(eq(s.staffGroupMember.groupId, groupId));
	for (const member of members) {
		const effective = await getEffectiveAdminPermissions(member.userId, 'staff');
		const rest = [...effective].filter((permission) => !current.has(permission));
		if (permissionsMixJobs([...rest, ...next])) return true;
	}
	return false;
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