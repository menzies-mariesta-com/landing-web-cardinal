import type { PageServerLoad } from './$types';

/** Minimal load so marketing routes participate in layout navigation skeletons. */
export const load: PageServerLoad = async ({ parent }) => {
	await parent();
	return {};
};