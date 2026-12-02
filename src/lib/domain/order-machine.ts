import type { OrderStatus, PaymentStatus } from './enums';

/** Allowed target statuses per current status (order lifecycle state machine). */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
	placed: ['pending_confirmation', 'cancelled'],
	pending_confirmation: ['confirmed', 'cancelled'],
	confirmed: ['processing', 'cancelled'],
	processing: ['shipped', 'cancelled'],
	shipped: ['delivered', 'returned'],
	delivered: ['completed', 'returned'],
	completed: [],
	cancelled: [],
	returned: []
};

export function allowedOrderTransitions(from: OrderStatus): readonly OrderStatus[] {
	return ORDER_TRANSITIONS[from] ?? [];
}

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
	return ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function paymentStatusForMethod(method: 'cod' | 'bank_transfer' | 'stripe'): PaymentStatus {
	if (method === 'cod') return 'cod';
	return 'unpaid';
}