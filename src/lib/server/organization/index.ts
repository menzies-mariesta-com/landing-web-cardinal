import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import {
	PLATFORM_ORG_SLUG,
	slugifyOrganizationName,
	type OrganizationStatus
} from '#lib/domain/marketplace.ts';
import {
	ALL_SELLER_PERMISSIONS,
	SELLER_OWNER_PERMISSIONS,
	type SellerPermission
} from '#lib/domain/seller-permissions.ts';

export async function getPlatformOrganizationId(): Promise<number> {
	const [row] = await db
		.select({ id: s.organization.id })
		.from(s.organization)
		.where(eq(s.organization.slug, PLATFORM_ORG_SLUG))
		.limit(1);
	if (!row) throw new Error('Platform organization missing; run migrations/seed');
	return row.id;
}

export async function getOrganizationBySlug(slug: string) {
	const [row] = await db.select().from(s.organization).where(eq(s.organization.slug, slug)).limit(1);
	return row ?? null;
}

export async function getOrganizationById(id: number) {
	const [row] = await db.select().from(s.organization).where(eq(s.organization.id, id)).limit(1);
	return row ?? null;
}

export async function userOwnsOrganization(userId: string): Promise<boolean> {
	const [row] = await db
		.select({ id: s.organizationMember.id })
		.from(s.organizationMember)
		.where(and(eq(s.organizationMember.userId, userId), eq(s.organizationMember.role, 'owner')))
		.limit(1);
	return Boolean(row);
}

export async function getSellerMembershipForUser(userId: string) {
	const rows = await db
		.select({
			member: s.organizationMember,
			organization: s.organization
		})
		.from(s.organizationMember)
		.innerJoin(s.organization, eq(s.organization.id, s.organizationMember.organizationId))
		.where(eq(s.organizationMember.userId, userId));
	return rows;
}

export async function getPrimarySellerContext(userId: string, preferredOrgSlug?: string | null) {
	const rows = await getSellerMembershipForUser(userId);
	const active = rows.filter((r) => r.organization.status !== 'suspended');
	if (preferredOrgSlug) {
		const match = active.find((r) => r.organization.slug === preferredOrgSlug);
		if (match) return match;
	}
	const owner = active.find((r) => r.member.role === 'owner');
	if (owner) return owner;
	return active[0] ?? null;
}

export function sellerPermissionsForMember(
	role: 'owner' | 'staff',
	stored: string[] | null | undefined
): Set<SellerPermission> {
	if (role === 'owner') return new Set(SELLER_OWNER_PERMISSIONS);
	const allowed = new Set(ALL_SELLER_PERMISSIONS);
	return new Set(
		(stored ?? []).filter((p): p is SellerPermission => allowed.has(p as SellerPermission))
	);
}

export async function createOrganizationForOwner(input: {
	userId: string;
	displayName: string;
	slug?: string;
	description?: string;
	status?: OrganizationStatus;
	isPlatform?: boolean;
	commissionBps?: number;
}) {
	const existingOwner = await userOwnsOrganization(input.userId);
	if (existingOwner && !input.isPlatform) {
		throw new Error('This account already has a seller organization');
	}
	const slug = input.slug ?? slugifyOrganizationName(input.displayName);
	const [org] = await db
		.insert(s.organization)
		.values({
			slug,
			displayName: input.displayName,
			description: input.description ?? null,
			status: input.status ?? 'pending_setup',
			isPlatform: input.isPlatform ?? false,
			commissionBps: input.commissionBps ?? 0
		})
		.returning();
	await db.insert(s.organizationMember).values({
		organizationId: org.id,
		userId: input.userId,
		role: 'owner',
		permissions: [...SELLER_OWNER_PERMISSIONS]
	});
	return org;
}

export async function activateOrganization(orgId: number) {
	await db
		.update(s.organization)
		.set({ status: 'active', updatedAt: new Date() })
		.where(eq(s.organization.id, orgId));
}

export async function listActiveOrganizations(limit = 100) {
	return db
		.select()
		.from(s.organization)
		.where(eq(s.organization.status, 'active'))
		.limit(limit);
}

export async function refreshOrganizationRating(organizationId: number) {
	const [{ avg, count }] = await db
		.select({
			avg: sql<number>`coalesce(avg(${s.product.avgRating})::float,0)`,
			count: sql<number>`coalesce(sum(${s.product.reviewCount})::int,0)`
		})
		.from(s.product)
		.where(eq(s.product.organizationId, organizationId));
	await db
		.update(s.organization)
		.set({ avgRating: avg, reviewCount: count, updatedAt: new Date() })
		.where(eq(s.organization.id, organizationId));
}