import type { PageServerLoad } from './$types';
import { listActiveMembershipPlans, getLatestSubscriptionForUser } from '#lib/server/membership/index.ts';
import { isMembershipEntitled, type MembershipStatus } from '#lib/domain/membership.ts';

export const load: PageServerLoad = async (event) => {
	const { locals } = event;
	const plans = await listActiveMembershipPlans();
	const subscription = locals.user ? await getLatestSubscriptionForUser(locals.user.id) : null;
	const entitled =
		subscription &&
		isMembershipEntitled(subscription.status as MembershipStatus, subscription.currentPeriodEnd);
	const timeZone =
		event.request.headers.get('cf-timezone')?.trim() ||
		event.cookies.get('cardinal_tz')?.trim() ||
		'Asia/Yangon';
	const renewalIso =
		subscription?.currentPeriodEnd instanceof Date
			? subscription.currentPeriodEnd.toISOString()
			: subscription?.currentPeriodEnd
				? String(subscription.currentPeriodEnd)
				: null;
	return {
		plans,
		subscription,
		entitled: Boolean(entitled),
		renewalIso,
		timeZone,
		stripePortalAvailable: Boolean(process.env.STRIPE_SECRET_KEY?.trim())
	};
};