import { ORDER_STATUS_BEHAVIORS } from '#lib/domain/order-status-behavior.ts';
import type { OrderStatus } from '#lib/domain/enums.ts';
import { sendOrderPlacedEmail, sendOrderShippedEmail } from '#lib/server/email/stub.ts';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';
import { notifyOrderEvent } from '#lib/server/notifications/index.ts';
import { dispatchOrderStatusWebhook } from '#lib/server/orders/regional-webhook.ts';

export type OrderRecipient = {
	orderId: number;
	orderNumber: string;
	userId: string | null;
	guestEmail: string | null;
};

async function emailGuestStatus(
	to: string,
	orderNumber: string,
	status: OrderStatus,
	tracking?: string
): Promise<void> {
	if (status === 'placed' || status === 'pending_confirmation') {
		await sendOrderPlacedEmail(to, orderNumber);
		return;
	}
	if (status === 'shipped') {
		await sendOrderShippedEmail(to, orderNumber, tracking);
		return;
	}
	const subject = `Order ${orderNumber} — ${status.replace(/_/g, ' ')}`;
	await sendTransactionalEmail({
		to,
		subject,
		text: `Your order ${orderNumber} is now ${status.replace(/_/g, ' ')}.`
	});
}

export type OrderStatusSideEffectOpts = {
	body?: string;
	tracking?: string;
	/** When false, skip guest order emails (cookie opt-out at checkout boundary). */
	sendCustomerOrderEmail?: boolean;
};

/** Customer email + in-app notification + regional webhook after a status change. */
export async function runOrderStatusSideEffects(
	order: OrderRecipient,
	status: OrderStatus,
	extra?: OrderStatusSideEffectOpts
): Promise<void> {
	const behavior = ORDER_STATUS_BEHAVIORS[status];
	const sendOrderEmail = extra?.sendCustomerOrderEmail !== false;

	const email = order.guestEmail?.trim() || null;
	if (behavior.sendCustomerEmailOnEntry && email && sendOrderEmail) {
		await emailGuestStatus(email, order.orderNumber, status, extra?.tracking);
	}
	if (behavior.sendCustomerEmailOnEntry && order.userId) {
		await notifyOrderEvent(order.userId, order.orderId, order.orderNumber, behavior.emailKind ?? status, extra);
	}

	await dispatchOrderStatusWebhook({
		event: behavior.regionalWebhookEvent ?? `order.status.${status}`,
		orderId: order.orderId,
		orderNumber: order.orderNumber,
		status,
		at: new Date().toISOString()
	});
}