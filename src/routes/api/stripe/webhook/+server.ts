import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handleStripeCheckoutCompleted } from '#lib/server/payments/stripe-gateway.ts';
import { createHmac, timingSafeEqual } from 'node:crypto';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

export const POST: RequestHandler = async (event) => {
	try {
		assertRouteSecurityPrelude(event, 'api.stripe.webhook', { skipCsrf: true });
		const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
		if (!secret) throw error(503, 'STRIPE_WEBHOOK_SECRET not configured');

		const raw = await event.request.text();
		const sig = event.request.headers.get('stripe-signature');
		if (!sig) throw error(400, 'Missing signature');

		const parts = Object.fromEntries(
			sig.split(',').map((p) => {
				const [k, v] = p.split('=');
				return [k.trim(), v];
			})
		);
		const timestamp = parts.t;
		const v1 = parts.v1;
		if (!timestamp || !v1) throw error(400, 'Invalid signature header');

		const signed = `${timestamp}.${raw}`;
		const expected = createHmac('sha256', secret).update(signed).digest('hex');
		const a = Buffer.from(v1, 'hex');
		const b = Buffer.from(expected, 'hex');
		if (a.length !== b.length || !timingSafeEqual(a, b)) throw error(400, 'Signature mismatch');

		let payload: { type?: string; data?: { object?: unknown } };
		try {
			payload = JSON.parse(raw);
		} catch {
			throw error(400, 'Invalid JSON');
		}

		if (payload.type === 'checkout.session.completed' && payload.data?.object) {
			await handleStripeCheckoutCompleted(
				payload.data.object as {
					id: string;
					metadata?: { order_id?: string };
					payment_status?: string;
				}
			);
		}
		return withApiSecurityHeaders(json({ received: true }), 'api.stripe.webhook');
	} catch (e) {
		safeApiFailure('api.stripe.webhook', e);
	}
};