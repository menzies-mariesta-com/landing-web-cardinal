import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const { cookieConsent } = await parent();
	return { cookieConsent };
};