import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { loadSellerPanelContext } from '#lib/server/seller/guards.ts';
import {
	activateManualPartnershipSubscription,
	resolveSellerPlanBillingForOrg,
	planEntitlementsFromRow,
	subscriptionEntitled
} from '#lib/server/partnership/subscription.ts';
import { partnershipSubscriptionBlockedReason } from '#lib/domain/seller-plan.ts';
import { isSettingEnabled, SETTING_FEATURE_SELLER_PLAN_MANUAL } from '#lib/domain/settings-keys.ts';
import { getSetting } from '#lib/server/settings/index.ts';
import {
	createSellerPlanCheckoutSession,
	sellerPlanStripeAvailable
} from '#lib/server/payments/partnership-stripe.ts';

export const load: PageServerLoad = async (event) => {
	const { ctx } = await loadSellerPanelContext(event);
	const subRow = await resolveSellerPlanBillingForOrg(ctx.organization.id);
	const billingReason = event.url.searchParams.get('reason')?.trim() || null;
	if (!subRow) {
		return {
			plan: null,
			subscription: null,
			entitled: false,
			block: null as string | null,
			isOwner: ctx.member.role === 'owner',
			billingReason,
			stripeAvailable: sellerPlanStripeAvailable(),
			manualBilling: isSettingEnabled(await getSetting(SETTING_FEATURE_SELLER_PLAN_MANUAL, '0'))
		};
	}
	const entitlements = planEntitlementsFromRow(subRow.plan);
	const block = partnershipSubscriptionBlockedReason({
		plan: entitlements,
		subscription: subRow.subscription
	});
	const stripeAvailable = sellerPlanStripeAvailable();
	const manualBilling = isSettingEnabled(await getSetting(SETTING_FEATURE_SELLER_PLAN_MANUAL, '0'));
	return {
		plan: subRow.plan,
		subscription: subRow.subscription,
		entitled: subscriptionEntitled(subRow.subscription),
		block,
		isOwner: ctx.member.role === 'owner',
		billingReason,
		checkoutConfigured: stripeAvailable || manualBilling,
		stripeAvailable,
		manualBilling,
		subscribed: event.url.searchParams.get('subscribed') === '1'
	};
};

export const actions: Actions = {
	checkout: async (event) => {
		const { ctx } = await loadSellerPanelContext(event);
		if (ctx.member.role !== 'owner') return fail(403, { message: 'Only the shop owner can purchase a plan' });
		const subRow = await resolveSellerPlanBillingForOrg(ctx.organization.id);
		if (!subRow) return fail(400, { message: 'No plan on file' });
		if (sellerPlanStripeAvailable()) {
			const { url } = await createSellerPlanCheckoutSession(ctx.organization.id, subRow.plan.id);
			if (url) throw redirect(303, url);
		}
		if (
			!sellerPlanStripeAvailable() &&
			isSettingEnabled(await getSetting(SETTING_FEATURE_SELLER_PLAN_MANUAL, '0'))
		) {
			await activateManualPartnershipSubscription(ctx.organization.id);
			throw redirect(303, '/seller/plan?subscribed=1');
		}
		return fail(503, { message: 'Seller plan checkout is not configured' });
	}
};