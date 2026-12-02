import type { OrderStatus } from '#lib/domain/enums.ts';

/** Staff SLA targets (hours from status entry) shown on admin order queues. */
export const ORDER_STATUS_SLA_HOURS: Partial<Record<OrderStatus, number>> = {
	pending_confirmation: 24,
	confirmed: 48,
	processing: 72,
	shipped: 168,
	delivered: 336,
	returned: 48
};

export function orderStatusSlaDueAt(status: OrderStatus, statusEnteredAt: Date): Date | null {
	const hours = ORDER_STATUS_SLA_HOURS[status];
	if (hours == null) return null;
	return new Date(statusEnteredAt.getTime() + hours * 60 * 60 * 1000);
}