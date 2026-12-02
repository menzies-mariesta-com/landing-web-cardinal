import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { configuredSocialProviderIds } from '#lib/server/auth/social-providers.ts';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) return redirect(302, url.searchParams.get('redirect') ?? '/');
	return {
		socialProviders: configuredSocialProviderIds()
	};
};