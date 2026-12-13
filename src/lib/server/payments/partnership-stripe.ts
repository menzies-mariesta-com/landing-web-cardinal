import { ORIGIN } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { getPartnershipSubscriptionForOrg, getPartnershipPlanById } from '#lib/server/partnership/subscription.ts';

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

export function sellerPlanStripeAvailable(): boolean {
	return Boolean(stripeSecret());
}

export async function createSellerPlanCheckoutSession(organizationId: number, planId: number) {
	const plan = await getPartnershipPlanById(planId);
	if (!plan?.isActive || plan.monthlyFeeCents <= 0) {
		throw new Error('Seller plan price not available');
	}
	const base = ORIGIN?.replace(/\/$/, '') ?? 'http://localhost:5173';
	const params = new URLSearchParams({
		mode: 'subscription',
		success_url: `${base}/seller/plan?subscribed=1`,
		cancel_url: `${base}/seller/plan`,
		'metadata[organization_id]': String(organizationId),
		'metadata[partnership_plan_id]': String(planId),
		'metadata[kind]': 'seller_plan',
		'line_items[0][quantity]': '1',
		'line_items[0][price_data][currency]': 'usd',
		'line_items[0][price_data][unit_amount]': String(plan.monthlyFeeCents),
		'line_items[0][price_data][recurring][interval]': 'month',
		'line_items[0][price_data][product_data][name]': `${plan.name} seller plan`
	});
	const session = await stripeFetch('/checkout/sessions', params);
	return { url: String(session.url ?? ''), sessionId: String(session.id ?? '') };
}

export async function activateSellerPlanFromStripeCheckout(session: {
	mode?: string;
	metadata?: Record<string, string>;
	customer?: string;
	subscription?: string;
}) {
	if (session.mode !== 'subscription') return;
	if (session.metadata?.kind !== 'seller_plan') return;
	const organizationId = Number(session.metadata.organization_id);
	const planId = Number(session.metadata.partnership_plan_id);
	if (!Number.isFinite(organizationId) || !Number.isFinite(planId)) return;

	const stripeSubId = typeof session.subscription === 'string' ? session.subscription : '';
	if (stripeSubId) {
		const [byStripe] = await db
			.select()
			.from(s.partnershipSubscription)
			.where(eq(s.partnershipSubscription.stripeSubscriptionId, stripeSubId))
			.limit(1);
		if (byStripe) return;
	}

	const existing = await getPartnershipSubscriptionForOrg(organizationId);
	const now = new Date();
	const end = new Date(now);
	end.setMonth(end.getMonth() + 1);

	if (existing) {
		await db
			.update(s.partnershipSubscription)
			.set({
				planId,
				status: 'active',
				provider: 'stripe',
				currentPeriodStart: now,
				currentPeriodEnd: end,
				stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
				stripeSubscriptionId:
					typeof session.subscription === 'string' ? session.subscription : null,
				updatedAt: now
			})
			.where(eq(s.partnershipSubscription.organizationId, organizationId));
	} else {
		await db.insert(s.partnershipSubscription).values({
			organizationId,
			planId,
			status: 'active',
			provider: 'stripe',
			currentPeriodStart: now,
			currentPeriodEnd: end,
			stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
			stripeSubscriptionId:
				typeof session.subscription === 'string' ? session.subscription : null
		});
	}
}