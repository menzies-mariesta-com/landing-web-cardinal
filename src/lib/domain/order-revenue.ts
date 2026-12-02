import type { OrderStatus } from '#lib/domain/enums.ts';

/** Order statuses excluded from gross revenue rollups (admin dashboard, exports). */
export const REVENUE_EXCLUDED_STATUSES: readonly OrderStatus[] = ['cancelled'];

export function orderCountsTowardRevenue(status: OrderStatus): boolean {
	return !REVENUE_EXCLUDED_STATUSES.includes(status);
}