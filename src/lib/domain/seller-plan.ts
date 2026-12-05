import { isMembershipEntitled, type MembershipStatus } from '#lib/domain/membership.ts';
import {
	ALL_SELLER_PERMISSIONS,
	type SellerPermission
} from '#lib/domain/seller-permissions.ts';

export type PartnershipPlanEntitlements = {
	monthlyFeeCents: number;
	dashboardPermissions: SellerPermission[];
};

export function parseDashboardPermissions(raw: string[] | null | undefined): SellerPermission[] {
	const allowed = new Set(ALL_SELLER_PERMISSIONS);
	return (raw ?? []).filter((p): p is SellerPermission => allowed.has(p as SellerPermission));
}

export function planRequiresPaidSubscription(monthlyFeeCents: number): boolean {
	return monthlyFeeCents > 0;
}

export function intersectSellerPermissions(
	rolePermissions: Set<SellerPermission>,
	planPermissions: SellerPermission[]
): Set<SellerPermission> {
	const plan = new Set(planPermissions);
	return new Set([...rolePermissions].filter((p) => plan.has(p)));
}

export function isPartnershipSubscriptionEntitled(
	status: MembershipStatus,
	periodEnd: Date | string
): boolean {
	const end = periodEnd instanceof Date ? periodEnd : new Date(periodEnd);
	return isMembershipEntitled(status, end);
}

export function partnershipSubscriptionBlockedReason(input: {
	plan: PartnershipPlanEntitlements;
	subscription: { status: MembershipStatus; currentPeriodEnd: Date | string } | null;
}): 'pay_required' | 'expired' | null {
	if (!planRequiresPaidSubscription(input.plan.monthlyFeeCents)) {
		return input.subscription ? null : null;
	}
	if (!input.subscription) return 'pay_required';
	if (input.subscription.status === 'past_due') return 'pay_required';
	if (!isPartnershipSubscriptionEntitled(input.subscription.status, input.subscription.currentPeriodEnd)) {
		return 'expired';
	}
	return null;
}