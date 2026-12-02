import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { acceptTeamInvite, getInviteByToken } from '#lib/server/admin/invites.ts';
import { configuredSocialProviderIds } from '#lib/server/auth/social-providers.ts';
import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	const invite = await getInviteByToken(params.token);
	if (!invite) throw error(404, 'Invite not found or expired');
	if (invite.revokedAt) throw error(410, 'This invite was revoked');
	if (invite.acceptedAt) throw error(410, 'This invite was already accepted');
	if (invite.expiresAt.getTime() < Date.now()) throw error(410, 'This invite has expired');

	const providers = configuredSocialProviderIds().map((id) => ({
		id,
		label: socialProviderLabels[id as StoreSocialProvider]
	}));

	return {
		invite: {
			email: invite.email,
			expiresAt: invite.expiresAt,
			message: invite.message
		},
		providers,
		user: locals.user ? { email: locals.user.email, id: locals.user.id } : null,
		token: params.token
	};
};

export const actions: Actions = {
	accept: async (event) => {
		if (!event.locals.user) {
			return fail(401, { message: 'Sign in first using the options below.' });
		}
		try {
			await acceptTeamInvite({
				token: event.params.token,
				userId: event.locals.user.id,
				userEmail: event.locals.user.email
			});
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Could not accept invite' });
		}
		throw redirect(303, '/admin');
	}
};