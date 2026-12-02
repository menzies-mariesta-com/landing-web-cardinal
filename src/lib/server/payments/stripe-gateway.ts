import type { PaymentStatus } from '#lib/domain/enums.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { confirmPayment } from '#lib/server/orders/index.ts';
import type { PaymentGateway } from './stripe-seam.ts';
import { ORIGIN } from '$app/env/private';

function stripeSecret(): string | null {
	return process.env.STRIPE_SECRET_KEY?.trim() || null;
}

async function stripeFetch(path: string, body: URLSearchParams) {
	const key = stripeSecret();
	if (!key) throw new Error('STRIPE_SECRET_KEY not configured');
	const res = await fetch(`https://api.stripe.com/v1${path}`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${key}`,
			'Content-Type': 'application/x-www-form-urlencoded'
		},
		body
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(`Stripe error ${res.status}: ${text.slice(0, 200)}`);
	}
	return res.json() as Promise<Record<string, unknown>>;
}

export function stripeGatewayAvailable(): boolean {
	return Boolean(stripeSecret());
}

export function createStripeGateway(): PaymentGateway {
	return {
		provider: 'stripe',
		async createCheckoutSession(orderId: number, amountCents: number) {
			const [order] = await db.select().from(s.order).where(eq(s.order.id, orderId));
			if (!order) throw new Error('Order not found');
			const base = ORIGIN?.replace(/\/$/, '') ?? 'http://localhost:5173';
			const session = await stripeFetch('/checkout/sessions', new URLSearchParams({
				mode: 'payment',
				success_url: `${base}/checkout/success?order=${encodeURIComponent(order.orderNumber)}`,
				cancel_url: `${base}/checkout`,
				'line_items[0][price_data][currency]': order.currency.toLowerCase(),
				'line_items[0][price_data][product_data][name]': `Order ${order.orderNumber}`,
				'line_items[0][price_data][unit_amount]': String(amountCents),
				'line_items[0][quantity]': '1',
				'metadata[order_id]': String(orderId)
			}));
			const externalId = String(session.id ?? '');
			await db.insert(s.paymentIntent).values({
				orderId,
				provider: 'stripe',
				externalId,
				status: 'pending',
				amountCents,
				metadata: { checkoutSessionId: externalId }
			});
			return { url: String(session.url ?? ''), externalId };
		},
		async confirmExternalPayment(externalId: string) {
			const key = stripeSecret();
			if (!key) return 'unpaid';
			const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${externalId}`, {
				headers: { Authorization: `Bearer ${key}` }
			});
			if (!res.ok) return 'unpaid';
			const session = (await res.json()) as { payment_status?: string };
			const paid = session.payment_status === 'paid';
			return paid ? 'paid_manual' : 'unpaid';
		}
	};
}

export async function handleStripeCheckoutCompleted(session: {
	id: string;
	metadata?: { order_id?: string };
	payment_status?: string;
}) {
	if (session.payment_status !== 'paid') return;
	const orderId = Number(session.metadata?.order_id);
	if (!orderId) return;
	const [intent] = await db
		.select()
		.from(s.paymentIntent)
		.where(eq(s.paymentIntent.externalId, session.id));
	if (intent) {
		await db
			.update(s.paymentIntent)
			.set({ status: 'succeeded' })
			.where(eq(s.paymentIntent.id, intent.id));
	}
	await confirmPayment(orderId, 'stripe-webhook', 'paid_manual');
}