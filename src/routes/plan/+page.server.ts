import type { PageServerLoad } from './$types';
import { listActiveMembershipPlans } from '#lib/server/membership/index.ts';

export const load: PageServerLoad = async () => {
	const consumerPlans = await listActiveMembershipPlans();
	return { consumerPlans };
};
