import type { PageServerLoad } from './$types';
import { listActiveMembershipPlans } from '#lib/server/membership/index.ts';
import { listActivePartnershipPlans } from '#lib/server/partnership/index.ts';

export const load: PageServerLoad = async () => {
	const [consumerPlans, sellerPlans] = await Promise.all([
		listActiveMembershipPlans(),
		listActivePartnershipPlans()
	]);
	return { consumerPlans, sellerPlans };
};