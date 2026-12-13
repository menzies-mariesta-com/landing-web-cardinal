import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { listActiveMembershipPlans, getLatestSubscriptionForUser } from '#lib/server/membership/index.ts';
import { isMembershipEntitled, type MembershipStatus } from '#lib/domain/membership.ts';
import { requireUser } from '#lib/server/guards.ts';
import {
	getLatestApplicationForUser,
	getOrCreateDraftApplication,
	listActivePartnershipPlans,
	submitApplication,
	updateDraftApplication
} from '#lib/server/partnership/index.ts';
import { getPrimarySellerContext } from '#lib/server/organization/index.ts';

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
	const sellerPlans = await listActivePartnershipPlans();
	const application = locals.user ? await getLatestApplicationForUser(locals.user.id) : null;
	const sellerShop = locals.user ? await getPrimarySellerContext(locals.user.id) : null;
	return {
		plans,
		subscription,
		entitled: Boolean(entitled),
		renewalIso,
		timeZone,
		stripePortalAvailable: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
		sellerPlans,
		selectedPlanSlug: event.url.searchParams.get('plan')?.trim() || null,
		signedIn: Boolean(locals.user),
		application: application
			? {
					status: application.status,
					planId: application.planId,
					businessName: application.businessName,
					contactPhone: application.contactPhone,
					intendedCategories: application.intendedCategories,
					payoutNotes: application.payoutNotes
				}
			: null,
		sellerShopStatus: sellerShop?.organization.status ?? null
	};
};

export const actions: Actions = {
	apply: async (event) => {
		const user = requireUser(event);
		const fd = await event.request.formData();
		const planSlug = String(fd.get('planSlug') ?? '').trim();
		const businessName = String(fd.get('businessName') ?? '').trim();
		const plans = await listActivePartnershipPlans();
		const plan = plans.find((p) => p.slug === planSlug);
		if (!plan) return fail(400, { message: 'Choose a seller plan.' });
		if (!businessName) return fail(400, { message: 'Business name is required.' });

		const latest = await getLatestApplicationForUser(user.id);
		if (latest && latest.status !== 'draft') {
			return fail(400, { message: 'You already have a seller application.' });
		}
		const draft = latest ?? (await getOrCreateDraftApplication(user.id));
		try {
			await updateDraftApplication(draft.id, user.id, {
				planId: plan.id,
				businessName,
				contactPhone: String(fd.get('contactPhone') ?? '').trim(),
				intendedCategories: String(fd.get('intendedCategories') ?? '').trim(),
				payoutNotes: String(fd.get('payoutNotes') ?? '').trim()
			});
			await submitApplication(draft.id, user.id);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Could not submit application' });
		}
		return { submitted: true };
	},
	continueSetup: async (event) => {
		requireUser(event);
		throw redirect(303, '/seller/onboarding');
	}
};
