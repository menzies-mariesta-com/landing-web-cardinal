import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { requireUser } from '#lib/server/guards.ts';
import {
	getLatestSubscriptionForUser,
	listActiveMembershipPlans,
	setCancelAtPeriodEnd,
	getMembershipPriceById,
	activateManualSubscription
} from '#lib/server/membership/index.ts';
import {
	createMembershipCheckoutSession,
	createStripeBillingPortalUrl,
	membershipStripeAvailable
} from '#lib/server/payments/membership-stripe.ts';
import { isMembershipEntitled, type MembershipStatus } from '#lib/domain/membership.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { isSettingEnabled, SETTING_FEATURE_MEMBERSHIP_MANUAL } from '#lib/domain/settings-keys.ts';
import { getSetting } from '#lib/server/settings/index.ts';

export const load: PageServerLoad = async (event) => {
	const user = requireUser(event);
	const [plans, subscription] = await Promise.all([
		listActiveMembershipPlans(),
		getLatestSubscriptionForUser(user.id)
	]);
	let plan = null;
	if (subscription) {
		[plan] = await db
			.select()
			.from(s.membershipPlan)
			.where(eq(s.membershipPlan.id, subscription.planId));
	}
	const entitled =
		subscription &&
		plan &&
		isMembershipEntitled(subscription.status as MembershipStatus, subscription.currentPeriodEnd);
	const stripeAvailable = membershipStripeAvailable();
	const manualEnabled = isSettingEnabled(
		await getSetting(SETTING_FEATURE_MEMBERSHIP_MANUAL, '0')
	);
	return {
		plans,
		subscription,
		plan,
		entitled: Boolean(entitled),
		stripeAvailable,
		manualEnabled,
		subscribed: event.url.searchParams.get('subscribed') === '1'
	};
};

export const actions: Actions = {
	cancel: async (event) => {
		const user = requireUser(event);
		const id = Number((await event.request.formData()).get('subscriptionId'));
		try {
			await setCancelAtPeriodEnd(id, user.id, true);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Cancel failed' });
		}
		return { canceled: true };
	},
	portal: async (event) => {
		const user = requireUser(event);
		const sub = await getLatestSubscriptionForUser(user.id);
		if (!sub?.stripeCustomerId) return fail(400, { message: 'Billing portal unavailable' });
		const url = await createStripeBillingPortalUrl(sub.stripeCustomerId);
		throw redirect(303, url);
	},
	subscribeManual: async (event) => {
		const user = requireUser(event);
		if (membershipStripeAvailable()) {
			return fail(400, { message: 'Use Stripe checkout for membership' });
		}
		if (!isSettingEnabled(await getSetting(SETTING_FEATURE_MEMBERSHIP_MANUAL, '0'))) {
			return fail(400, { message: 'Manual membership not enabled' });
		}
		const priceId = Number((await event.request.formData()).get('priceId'));
		const row = await getMembershipPriceById(priceId);
		if (!row) return fail(400, { message: 'Invalid price' });
		await activateManualSubscription({
			userId: user.id,
			planId: row.plan.id,
			priceId: row.price.id
		});
		throw redirect(303, '/account/membership?subscribed=1');
	}
};