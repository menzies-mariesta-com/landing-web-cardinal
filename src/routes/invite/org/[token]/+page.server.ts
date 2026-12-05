import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { acceptOrganizationInvite, getOrganizationInviteByToken } from '#lib/server/marketplace/org-invites.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { configuredSocialProviderIds } from '#lib/server/auth/social-providers.ts';
import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	const invite = await getOrganizationInviteByToken(params.token);
	if (!invite) throw error(404, 'Invite not found or expired');
	const [org] = await db
		.select()
		.from(s.organization)
		.where(eq(s.organization.id, invite.organizationId))
		.limit(1);
	const providers = configuredSocialProviderIds().map((id) => ({
		id,
		label: socialProviderLabels[id as StoreSocialProvider]
	}));
	return {
		invite: { email: invite.email, expiresAt: invite.expiresAt },
		organization: org ? { displayName: org.displayName } : null,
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
			const orgId = await acceptOrganizationInvite(
				event.params.token,
				event.locals.user.id,
				event.locals.user.email
			);
			void orgId;
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Could not accept invite' });
		}
		throw redirect(303, '/seller');
	}
};