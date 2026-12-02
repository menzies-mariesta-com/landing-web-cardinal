import type { OrderStatus } from '#lib/domain/enums.ts';
import { allowedOrderTransitions } from '#lib/domain/order-machine.ts';
import { orderCountsTowardRevenue } from '#lib/domain/order-revenue.ts';
import { ORDER_STATUS_SLA_HOURS } from '#lib/domain/order-sla.ts';

export type InventoryEffectOnEntry =
	| 'none'
	| 'reserve_on_place'
	| 'release_on_cancel'
	| 'decrement_on_ship'
	| 'restore_on_return';

export type OrderStatusBehavior = {
	status: OrderStatus;
	/** Human-readable transition doc for ops (from state machine). */
	allowedTargets: readonly OrderStatus[];
	sendCustomerEmailOnEntry: boolean;
	emailKind: string | null;
	adminSlaHours: number | null;
	inventoryEffect: InventoryEffectOnEntry;
	countsInRevenue: boolean;
	regionalWebhookEvent: string | null;
};

const INVENTORY_BY_STATUS: Record<OrderStatus, InventoryEffectOnEntry> = {
	placed: 'reserve_on_place',
	pending_confirmation: 'reserve_on_place',
	confirmed: 'none',
	processing: 'none',
	shipped: 'decrement_on_ship',
	delivered: 'none',
	completed: 'none',
	cancelled: 'release_on_cancel',
	returned: 'restore_on_return'
};

const EMAIL_BY_STATUS: Partial<Record<OrderStatus, string>> = {
	placed: 'placed',
	pending_confirmation: 'placed',
	confirmed: 'confirmed',
	processing: 'processing',
	shipped: 'shipped',
	delivered: 'delivered',
	completed: 'completed',
	cancelled: 'cancelled',
	returned: 'returned'
};

function buildBehavior(status: OrderStatus): OrderStatusBehavior {
	const emailKind = EMAIL_BY_STATUS[status] ?? null;
	return {
		status,
		allowedTargets: allowedOrderTransitions(status),
		sendCustomerEmailOnEntry: emailKind != null,
		emailKind,
		adminSlaHours: ORDER_STATUS_SLA_HOURS[status] ?? null,
		inventoryEffect: INVENTORY_BY_STATUS[status],
		countsInRevenue: orderCountsTowardRevenue(status),
		regionalWebhookEvent: emailKind ? `order.status.${status}` : null
	};
}

export const ORDER_STATUS_BEHAVIORS: Record<OrderStatus, OrderStatusBehavior> = Object.fromEntries(
	(
		[
			'placed',
			'pending_confirmation',
			'confirmed',
			'processing',
			'shipped',
			'delivered',
			'completed',
			'cancelled',
			'returned'
		] as const satisfies readonly OrderStatus[]
	).map((status) => [status, buildBehavior(status)])
) as Record<OrderStatus, OrderStatusBehavior>;

export function transitionDocLine(status: OrderStatus): string {
	const b = ORDER_STATUS_BEHAVIORS[status];
	const targets = b.allowedTargets.length ? b.allowedTargets.join(', ') : '(terminal)';
	return `${status}: may transition to ${targets}`;
}