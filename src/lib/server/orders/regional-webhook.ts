import type { OrderStatus } from '#lib/domain/enums.ts';
import { ORDER_STATUS_BEHAVIORS } from '#lib/domain/order-status-behavior.ts';

export type OrderWebhookPayload = {
	event: string;
	orderId: number;
	orderNumber: string;
	status: OrderStatus;
	at: string;
};

/** Best-effort regional outbound webhook; no-op when URL unset. */
export async function dispatchOrderStatusWebhook(payload: OrderWebhookPayload): Promise<void> {
	const url = process.env.ORDER_STATUS_WEBHOOK_URL?.trim();
	if (!url) return;

	const behavior = ORDER_STATUS_BEHAVIORS[payload.status];
	if (!behavior.regionalWebhookEvent) return;

	try {
		await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ ...payload, event: behavior.regionalWebhookEvent })
		});
	} catch {
		// Regional hook must not block order transitions.
	}
}