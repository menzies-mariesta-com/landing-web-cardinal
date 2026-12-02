import type { PageServerLoad } from './$types';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';
import { listAllOrders } from '#lib/server/orders/index.ts';
import { orderStatusSlaDueAt } from '#lib/domain/order-sla.ts';
import type { OrderStatus } from '#lib/domain/enums.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'orders:view');
	const orders = await listAllOrders(100);
	const counts = new Map<string, number>();
	for (const o of orders) {
		counts.set(o.status, (counts.get(o.status) ?? 0) + 1);
	}
	const countsByStatus = [...counts.entries()].map(([status, count]) => ({ status, count }));
	const ordersWithSla = orders.map((o) => ({
		...o,
		slaDueAt: orderStatusSlaDueAt(o.status as OrderStatus, o.placedAt)
	}));
	return { orders: ordersWithSla, countsByStatus };
};