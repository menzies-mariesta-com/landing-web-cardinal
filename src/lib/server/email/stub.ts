import { sendTransactionalEmail } from '#lib/server/email/send.ts';

export async function sendOrderPlacedEmail(to: string, orderNumber: string) {
	await sendTransactionalEmail({
		to,
		subject: `Order ${orderNumber} received`,
		text: `Thank you for your order. Your order number is ${orderNumber}. We will confirm payment and notify you when it ships.`
	});
}

export async function sendOrderShippedEmail(to: string, orderNumber: string, tracking?: string) {
	await sendTransactionalEmail({
		to,
		subject: `Order ${orderNumber} shipped`,
		text: tracking
			? `Your order ${orderNumber} has shipped. Tracking: ${tracking}`
			: `Your order ${orderNumber} has shipped.`
	});
}