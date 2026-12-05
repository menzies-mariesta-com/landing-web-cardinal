import { describe, expect, it } from 'vitest';
import {
	intersectSellerPermissions,
	planRequiresPaidSubscription,
	partnershipSubscriptionBlockedReason
} from './seller-plan.ts';
import { SELLER_STAFF_DEFAULT } from '#lib/domain/seller-permissions.ts';

describe('seller plan entitlements', () => {
	it('requires payment for paid tiers', () => {
		expect(planRequiresPaidSubscription(2900)).toBe(true);
		expect(planRequiresPaidSubscription(0)).toBe(false);
	});

	it('intersects role and plan permissions', () => {
		const role = new Set(SELLER_STAFF_DEFAULT);
		const merged = intersectSellerPermissions(role, ['dashboard:view', 'payouts:view']);
		expect(merged.has('dashboard:view')).toBe(true);
		expect(merged.has('orders:view')).toBe(false);
	});

	it('blocks paid plans without active subscription', () => {
		expect(
			partnershipSubscriptionBlockedReason({
				plan: { monthlyFeeCents: 2900, dashboardPermissions: [] },
				subscription: null
			})
		).toBe('pay_required');
	});

	it('blocks past_due paid subscriptions until checkout', () => {
		const end = new Date();
		end.setMonth(end.getMonth() + 1);
		expect(
			partnershipSubscriptionBlockedReason({
				plan: { monthlyFeeCents: 2900, dashboardPermissions: [] },
				subscription: { status: 'past_due', currentPeriodEnd: end }
			})
		).toBe('pay_required');
	});
});