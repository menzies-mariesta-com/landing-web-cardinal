import type { OrderStatus, PaymentStatus } from '#lib/domain/enums.ts';

export type StatusBadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export function orderStatusPresentation(status: OrderStatus | string): {
	label: string;
	tone: StatusBadgeTone;
} {
	const s = status as OrderStatus;
	switch (s) {
		case 'placed':
			return { label: 'Placed', tone: 'info' };
		case 'pending_confirmation':
			return { label: 'Pending confirmation', tone: 'warning' };
		case 'confirmed':
			return { label: 'Confirmed', tone: 'info' };
		case 'processing':
			return { label: 'Processing', tone: 'info' };
		case 'shipped':
			return { label: 'Shipped', tone: 'success' };
		case 'delivered':
			return { label: 'Delivered', tone: 'success' };
		case 'completed':
			return { label: 'Completed', tone: 'success' };
		case 'cancelled':
			return { label: 'Cancelled', tone: 'danger' };
		case 'returned':
			return { label: 'Returned', tone: 'warning' };
		default:
			return { label: String(status).replaceAll('_', ' '), tone: 'neutral' };
	}
}

export function paymentStatusPresentation(status: PaymentStatus | string): {
	label: string;
	tone: StatusBadgeTone;
} {
	const s = status as PaymentStatus;
	switch (s) {
		case 'unpaid':
			return { label: 'Unpaid', tone: 'warning' };
		case 'cod':
			return { label: 'Cash on delivery', tone: 'info' };
		case 'paid_manual':
			return { label: 'Paid', tone: 'success' };
		case 'refunded':
			return { label: 'Refunded', tone: 'neutral' };
		default:
			return { label: String(status).replaceAll('_', ' '), tone: 'neutral' };
	}
}

export const badgeToneClasses: Record<StatusBadgeTone, string> = {
	neutral: 'border-border bg-surface-muted text-ink',
	info: 'border-sky-200 bg-sky-50 text-sky-900',
	success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
	warning: 'border-amber-200 bg-amber-50 text-amber-950',
	danger: 'border-red-200 bg-red-50 text-red-900'
};