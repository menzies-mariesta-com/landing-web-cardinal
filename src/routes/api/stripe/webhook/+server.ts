import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handleStripeCheckoutCompleted } from '#lib/server/payments/stripe-gateway.ts';
import { activateSubscriptionFromStripeCheckout } from '#lib/server/payments/membership-stripe.ts';
import { activateSellerPlanFromStripeCheckout } from '#lib/server/payments/partnership-stripe.ts';
import { recordMembershipEvent } from '#lib/server/membership/index.ts';
import { beginStripeWebhookEvent } from '#lib/server/security/stripe-webhook-events.ts';
import { createHmac, timingSafeEqual } from 'node:crypto';
import {
	assertRouteSecurityPrelude,
	safeApiFailure,
	withApiSecurityHeaders
} from '#lib/server/http/route-security-boundary.ts';

type CheckoutSessionPayload = {
	id: string;
	mode?: string;
	metadata?: Record<string, string> & { order_id?: string };
	payment_status?: string;
	customer?: string;
	subscription?: string;
};

function subscriptionCheckoutPaid(session: CheckoutSessionPayload): boolean {
	return !session.payment_status || session.payment_status === 'paid';
}

async function activatePaidSubscriptionCheckout(session: CheckoutSessionPayload) {
	if (session.mode !== 'subscription' || !subscriptionCheckoutPaid(session)) return;
	if (session.metadata?.kind === 'seller_plan') {
		await activateSellerPlanFromStripeCheckout(session);
		return;
	}
	await activateSubscriptionFromStripeCheckout(session);
}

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

		const stripeEventId = (payload as { id?: string }).id ?? `${payload.type ?? 'unknown'}-${timestamp}`;
		const gate = await beginStripeWebhookEvent({
			externalEventId: stripeEventId,
			kind: payload.type ?? 'unknown',
			rawBody: raw,
			organizationId: null
		});

		const session =
			payload.type === 'checkout.session.completed' && payload.data?.object
				? (payload.data.object as CheckoutSessionPayload)
				: null;

		if (gate.duplicate) {
			if (session?.mode === 'subscription') {
				await activatePaidSubscriptionCheckout(session);
			}
			return withApiSecurityHeaders(json({ received: true, duplicate: true }), 'api.stripe.webhook');
		}

		if (session) {
			if (session.mode === 'subscription') {
				if (subscriptionCheckoutPaid(session) && session.metadata?.kind !== 'seller_plan') {
					await recordMembershipEvent(stripeEventId, payload.type ?? 'checkout.session.completed', {
						sessionId: session.id
					});
				}
				await activatePaidSubscriptionCheckout(session);
			} else {
				await handleStripeCheckoutCompleted({
					id: session.id,
					metadata: session.metadata,
					payment_status: session.payment_status
				});
			}
		}
		return withApiSecurityHeaders(json({ received: true }), 'api.stripe.webhook');
	} catch (e) {
		safeApiFailure('api.stripe.webhook', e);
	}
};