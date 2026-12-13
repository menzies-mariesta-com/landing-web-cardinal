import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { loadSellerPayoutSnapshot } from '#lib/server/seller/payout-snapshot.ts';
import {
	createOrganizationInvite,
	listOrganizationInvites,
	restoreOrganizationInvites,
	revokeOrganizationInvites
} from '#lib/server/marketplace/org-invites.ts';
import { loadSellerPanelContext, requireSellerPermission } from '#lib/server/seller/guards.ts';

export const load: PageServerLoad = async ({ parent, ...event }) => {
	await requireSellerPermission(event, 'team:view');
	const { organization, sellerPermissions } = await parent();
	const { ctx } = await loadSellerPanelContext(event);
	const [payouts, members] = await Promise.all([
		loadSellerPayoutSnapshot(organization.id),
		db
		.select({
			member: s.organizationMember,
			user: s.user
		})
		.from(s.organizationMember)
		.innerJoin(s.user, eq(s.user.id, s.organizationMember.userId))
			.where(eq(s.organizationMember.organizationId, ctx.organization.id))
	]);
	const invites = await listOrganizationInvites(ctx.organization.id);
	const shopQ = organization.slug ? `?shop=${encodeURIComponent(organization.slug)}` : '';
	return {
		stats: { members: members.length, invites: invites.length },
		payouts,
		permissions: { canExport: sellerPermissions.includes('team:view'), canInvite: sellerPermissions.includes('team:invite') },
		shopQuery: shopQ,
		members,
		invites,
		organization: ctx.organization
	};
};

export const actions: Actions = {
	invite: async (event) => {
		await requireSellerPermission(event, 'team:invite');
		const { ctx } = await loadSellerPanelContext(event);
		const email = String((await event.request.formData()).get('email') ?? '').trim();
		if (!email) return fail(400, { message: 'Email required' });
		try {
			const { inviteUrl } = await createOrganizationInvite({
				organizationId: ctx.organization.id,
				email,
				invitedByUserId: event.locals.user!.id
			});
			return { invited: true, inviteUrl };
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Invite failed' });
		}
	},
	exportCsv: async (event) => {
		await requireSellerPermission(event, 'team:view');
		const { ctx } = await loadSellerPanelContext(event);
		const members = await db
			.select({ email: s.user.email, role: s.organizationMember.role })
			.from(s.organizationMember)
			.innerJoin(s.user, eq(s.user.id, s.organizationMember.userId))
			.where(eq(s.organizationMember.organizationId, ctx.organization.id));
		const lines = ['email,role', ...members.map((m) => `${m.email},${m.role}`)];
		return { exportCsv: lines.join('\n'), filename: `cardinal-team-${ctx.organization.slug}.csv` };
	},
	batchRevokeInvites: async (event) => {
		await requireSellerPermission(event, 'team:invite');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('inviteId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		if (!ids.length) return fail(400, { message: 'No invites selected' });
		await revokeOrganizationInvites(ctx.organization.id, ids);
		return { undoBatch: true, batchIds: ids };
	},
	undoBatch: async (event) => {
		await requireSellerPermission(event, 'team:invite');
		const { ctx } = await loadSellerPanelContext(event);
		const ids = (await event.request.formData())
			.getAll('inviteId')
			.map((v) => Number(v))
			.filter((n) => n > 0);
		if (!ids.length) return fail(400, { message: 'Nothing to restore' });
		await restoreOrganizationInvites(ctx.organization.id, ids);
		return { restored: true };
	},
	autosaveInviteEmail: async () => ({ saved: true })
};