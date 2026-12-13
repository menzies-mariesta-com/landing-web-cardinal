import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { requireUser } from '#lib/server/guards.ts';
import { getMembershipPriceById, getLatestSubscriptionForUser } from '#lib/server/membership/index.ts';
import { createMembershipCheckoutSession, membershipStripeAvailable } from '#lib/server/payments/membership-stripe.ts';
import { activateManualSubscription } from '#lib/server/membership/index.ts';
import { isSettingEnabled, SETTING_FEATURE_MEMBERSHIP_MANUAL } from '#lib/domain/settings-keys.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import { isMembershipEntitled, type MembershipStatus } from '#lib/domain/membership.ts';

export const load: PageServerLoad = async (event) => {
	const user = requireUser(event);
	const priceId = Number(event.url.searchParams.get('price'));
	if (!Number.isFinite(priceId)) throw error(400, 'Missing price');

	const existing = await getLatestSubscriptionForUser(user.id);
	if (
		existing &&
		isMembershipEntitled(existing.status as MembershipStatus, existing.currentPeriodEnd)
	) {
		throw redirect(302, '/account/membership');
	}

	const row = await getMembershipPriceById(priceId);
	if (!row || !row.plan.isActive || !row.price.isActive) throw error(404, 'Plan not found');

	if (membershipStripeAvailable()) {
		const { url } = await createMembershipCheckoutSession(user.id, priceId);
		if (url) throw redirect(303, url);
	}

	if (
		!membershipStripeAvailable() &&
		isSettingEnabled(await getSetting(SETTING_FEATURE_MEMBERSHIP_MANUAL, '0'))
	) {
		await activateManualSubscription({
			userId: user.id,
			planId: row.plan.id,
			priceId: row.price.id
		});
		throw redirect(303, '/account/membership?subscribed=1');
	}

	throw error(503, 'Membership checkout is not configured');
};