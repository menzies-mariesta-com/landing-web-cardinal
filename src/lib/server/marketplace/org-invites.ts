import { randomBytes } from 'node:crypto';
import { ORIGIN } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import { SELLER_STAFF_DEFAULT } from '#lib/domain/seller-permissions.ts';

const TTL_MS = 7 * 86_400_000;

export function createOrgInviteToken() {
	return randomBytes(32).toString('base64url');
}

export async function createOrganizationInvite(input: {
	organizationId: number;
	email: string;
	invitedByUserId: string;
	permissions?: string[];
}) {
	const email = input.email.trim().toLowerCase();
	const token = createOrgInviteToken();
	const expiresAt = new Date(Date.now() + TTL_MS);
	const [row] = await db
		.insert(s.organizationInvite)
		.values({
			organizationId: input.organizationId,
			email,
			token,
			invitedByUserId: input.invitedByUserId,
			permissions: input.permissions ?? [...SELLER_STAFF_DEFAULT],
			expiresAt
		})
		.returning();
	return { row, inviteUrl: `${ORIGIN}/invite/org/${token}` };
}

export async function getOrganizationInviteByToken(token: string) {
	const [row] = await db
		.select()
		.from(s.organizationInvite)
		.where(eq(s.organizationInvite.token, token))
		.limit(1);
	if (!row || row.acceptedAt || row.revokedAt || row.expiresAt < new Date()) return null;
	return row;
}

export async function acceptOrganizationInvite(token: string, userId: string, userEmail: string) {
	const invite = await getOrganizationInviteByToken(token);
	if (!invite) throw new Error('Invite invalid or expired');
	if (userEmail.toLowerCase() !== invite.email.toLowerCase()) {
		throw new Error('Sign in with the invited email');
	}
	await db.insert(s.organizationMember).values({
		organizationId: invite.organizationId,
		userId,
		role: 'staff',
		permissions: invite.permissions
	});
	await db
		.update(s.organizationInvite)
		.set({ acceptedAt: new Date() })
		.where(eq(s.organizationInvite.id, invite.id));
	return invite.organizationId;
}

export async function listOrganizationInvites(organizationId: number) {
	return db
		.select()
		.from(s.organizationInvite)
		.where(
			and(
				eq(s.organizationInvite.organizationId, organizationId),
				isNull(s.organizationInvite.acceptedAt),
				isNull(s.organizationInvite.revokedAt)
			)
		)
		.orderBy(desc(s.organizationInvite.createdAt));
}

/** Soft-revoke so batch undo can restore the same token and permissions. */
export async function revokeOrganizationInvites(organizationId: number, inviteIds: number[]) {
	if (!inviteIds.length) return;
	const now = new Date();
	await db
		.update(s.organizationInvite)
		.set({ revokedAt: now })
		.where(
			and(
				eq(s.organizationInvite.organizationId, organizationId),
				isNull(s.organizationInvite.acceptedAt),
				isNull(s.organizationInvite.revokedAt),
				inArray(s.organizationInvite.id, inviteIds)
			)
		);
}

export async function restoreOrganizationInvites(organizationId: number, inviteIds: number[]) {
	if (!inviteIds.length) return;
	await db
		.update(s.organizationInvite)
		.set({ revokedAt: null })
		.where(
			and(
				eq(s.organizationInvite.organizationId, organizationId),
				isNull(s.organizationInvite.acceptedAt),
				inArray(s.organizationInvite.id, inviteIds)
			)
		);
}