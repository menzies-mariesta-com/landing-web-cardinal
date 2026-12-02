import { createHash, randomBytes } from 'node:crypto';
import { ORIGIN } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { deliverTeamInvite } from '#lib/server/auth/team-invite-mail.ts';
import { assignUserToGroup } from '#lib/server/admin/permissions.ts';
import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
import { configuredSocialProviderIds, type StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
import { and, desc, eq, isNull } from 'drizzle-orm';

const INVITE_TTL_MS = 7 * 86_400_000;

function hashToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

export function createInviteToken() {
	return randomBytes(32).toString('base64url');
}

export async function createTeamInvite(input: {
	email: string;
	groupIds: number[];
	invitedByUserId: string;
	message?: string;
}) {
	const email = input.email.trim().toLowerCase();
	if (!email.includes('@')) throw new Error('Invalid email');

	const token = createInviteToken();
	const expiresAt = new Date(Date.now() + INVITE_TTL_MS);

	const [row] = await db
		.insert(s.teamInvite)
		.values({
			email,
			tokenHash: hashToken(token),
			invitedByUserId: input.invitedByUserId,
			groupIds: input.groupIds,
			message: input.message,
			expiresAt
		})
		.returning();

	const providers = configuredSocialProviderIds().map((id) => ({
		id,
		label: socialProviderLabels[id as StoreSocialProvider]
	}));

	await deliverTeamInvite({
		email,
		inviteUrl: `${ORIGIN}/invite/${token}`,
		loginUrl: `${ORIGIN}/login?redirect=${encodeURIComponent(`/invite/${token}`)}`,
		providers,
		expiresAt,
		message: input.message
	});

	return row;
}

export async function getInviteByToken(token: string) {
	const [row] = await db
		.select()
		.from(s.teamInvite)
		.where(eq(s.teamInvite.tokenHash, hashToken(token)));
	return row ?? null;
}

export async function listPendingInvites() {
	return db
		.select()
		.from(s.teamInvite)
		.where(and(isNull(s.teamInvite.acceptedAt), isNull(s.teamInvite.revokedAt)))
		.orderBy(desc(s.teamInvite.createdAt));
}

export async function revokeInvite(inviteId: number) {
	await db.update(s.teamInvite).set({ revokedAt: new Date() }).where(eq(s.teamInvite.id, inviteId));
}

export async function acceptTeamInvite(input: {
	token: string;
	userId: string;
	userEmail: string;
}) {
	const invite = await getInviteByToken(input.token);
	if (!invite) throw new Error('Invite not found');
	if (invite.revokedAt) throw new Error('Invite was revoked');
	if (invite.acceptedAt) throw new Error('Invite already used');
	if (invite.expiresAt.getTime() < Date.now()) throw new Error('Invite expired');
	if (input.userEmail.trim().toLowerCase() !== invite.email) {
		throw new Error('Sign in with the invited email address');
	}

	await db.update(s.user).set({ role: 'staff' }).where(eq(s.user.id, input.userId));

	for (const groupId of invite.groupIds) {
		await assignUserToGroup(input.userId, groupId);
	}

	await db
		.update(s.teamInvite)
		.set({ acceptedAt: new Date(), acceptedByUserId: input.userId })
		.where(eq(s.teamInvite.id, invite.id));

	return invite;
}