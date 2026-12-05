import { ORIGIN } from '$app/env/private';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { getMembershipPriceById } from '#lib/server/membership/index.ts';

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

export function membershipStripeAvailable(): boolean {
	return Boolean(stripeSecret());
}

export async function createMembershipCheckoutSession(userId: string, priceId: number) {
	const row = await getMembershipPriceById(priceId);
	if (!row || !row.plan.isActive || !row.price.isActive) {
		throw new Error('Membership price not available');
	}
	const base = ORIGIN?.replace(/\/$/, '') ?? 'http://localhost:5173';
	const recurringInterval = row.price.interval === 'year' ? 'year' : 'month';
	const params = new URLSearchParams({
		mode: 'subscription',
		success_url: `${base}/account/membership?subscribed=1`,
		cancel_url: `${base}/pricing`,
		'metadata[user_id]': userId,
		'metadata[membership_price_id]': String(priceId),
		'metadata[membership_plan_id]': String(row.plan.id),
		'line_items[0][quantity]': '1',
		'line_items[0][price_data][currency]': row.price.currency.toLowerCase(),
		'line_items[0][price_data][unit_amount]': String(row.price.amountCents),
		'line_items[0][price_data][recurring][interval]': recurringInterval,
		'line_items[0][price_data][product_data][name]': `${row.plan.name} (${row.price.interval})`
	});
	const session = await stripeFetch('/checkout/sessions', params);
	return { url: String(session.url ?? ''), sessionId: String(session.id ?? '') };
}

export async function createStripeBillingPortalUrl(stripeCustomerId: string) {
	const base = ORIGIN?.replace(/\/$/, '') ?? 'http://localhost:5173';
	const portal = await stripeFetch('/billing_portal/sessions', new URLSearchParams({
		customer: stripeCustomerId,
		return_url: `${base}/account/membership`
	}));
	return String(portal.url ?? '');
}

function addIntervalMs(start: Date, interval: 'month' | 'year') {
	const end = new Date(start);
	if (interval === 'year') end.setFullYear(end.getFullYear() + 1);
	else end.setMonth(end.getMonth() + 1);
	return end;
}

export async function activateSubscriptionFromStripeCheckout(session: {
	id: string;
	mode?: string;
	metadata?: Record<string, string>;
	customer?: string;
	subscription?: string;
}) {
	if (session.mode !== 'subscription') return;
	const userId = session.metadata?.user_id;
	const priceId = Number(session.metadata?.membership_price_id);
	const planId = Number(session.metadata?.membership_plan_id);
	if (!userId || !priceId || !planId) return;

	const row = await getMembershipPriceById(priceId);
	if (!row) return;

	const start = new Date();
	const end = addIntervalMs(start, row.price.interval as 'month' | 'year');

	const [existing] = await db
		.select()
		.from(s.membershipSubscription)
		.where(eq(s.membershipSubscription.stripeSubscriptionId, session.subscription ?? ''))
		.limit(1);
	if (existing) return;

	await db.insert(s.membershipSubscription).values({
		userId,
		planId,
		priceId,
		status: 'active',
		provider: 'stripe',
		currentPeriodStart: start,
		currentPeriodEnd: end,
		stripeCustomerId: typeof session.customer === 'string' ? session.customer : null,
		stripeSubscriptionId:
			typeof session.subscription === 'string' ? session.subscription : session.id
	});
}