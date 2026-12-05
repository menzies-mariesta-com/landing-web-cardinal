import type { Actions, PageServerLoad } from './$types';
import {
	listActivePartnershipPlans,
	listPartnershipPageBlocks
} from '#lib/server/partnership/index.ts';

export const load: PageServerLoad = async () => {
	const [plans, blocks] = await Promise.all([
		listActivePartnershipPlans(),
		listPartnershipPageBlocks()
	]);
	return { plans, blocks };
};

export const actions: Actions = {
	exportCsv: async () => {
		const plans = await listActivePartnershipPlans();
		const lines = ['slug,name,fee_cents', ...plans.map((p) => [p.slug, p.name, p.monthlyFeeCents].join(','))];
		return { exportCsv: lines.join('\n'), filename: 'cardinal-seller-plans.csv' };
	}
};