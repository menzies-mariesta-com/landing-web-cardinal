import type { PageServerLoad } from './$types';
import { parsePageParam, slicePage } from '#lib/account/pagination.ts';
import { listOrdersForUser } from '#lib/server/orders/index.ts';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { user } = await parent();
	const all = await listOrdersForUser(user.id);
	const { page, pageSize } = parsePageParam(url.searchParams.get('page'));
	const { slice, total, page: p, pageSize: size } = slicePage(all, page);
	return { orders: slice, page: p, pageSize: size, totalOrders: total };
};