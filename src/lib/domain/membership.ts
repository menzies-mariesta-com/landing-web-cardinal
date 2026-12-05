export const MEMBERSHIP_INTERVALS = ['month', 'year'] as const;
export type MembershipInterval = (typeof MEMBERSHIP_INTERVALS)[number];

export const MEMBERSHIP_STATUSES = [
	'trialing',
	'active',
	'past_due',
	'canceled',
	'expired'
] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export const MEMBERSHIP_PROVIDERS = ['stripe', 'manual'] as const;
export type MembershipProvider = (typeof MEMBERSHIP_PROVIDERS)[number];

export type MembershipBenefitSnapshot = {
	percentOffBps: number;
	freeShipping: boolean;
	maxDiscountCents: number | null;
};

export type CheckoutDiscountPick = {
	discountCents: number;
	freeShipping: boolean;
	source: 'membership' | 'coupon' | null;
	message: string | null;
};

export function membershipDiscountCents(
	subtotalCents: number,
	percentOffBps: number,
	maxDiscountCents: number | null = null
): number {
	if (subtotalCents <= 0 || percentOffBps <= 0) return 0;
	let discount = Math.floor((subtotalCents * percentOffBps) / 10000);
	if (maxDiscountCents != null && maxDiscountCents > 0) {
		discount = Math.min(discount, maxDiscountCents);
	}
	return Math.min(subtotalCents, discount);
}

export function pickCheckoutDiscount(
	subtotalCents: number,
	membership: { percentOffBps: number; maxDiscountCents: number | null; freeShipping: boolean; label: string },
	coupon: { discountCents: number; freeShipping: boolean; message: string | null }
): CheckoutDiscountPick {
	const memberCents = membershipDiscountCents(
		subtotalCents,
		membership.percentOffBps,
		membership.maxDiscountCents
	);
	const memberFree = membership.freeShipping && memberCents >= 0;
	const couponCents = Math.max(0, coupon.discountCents);
	const couponFree = coupon.freeShipping;

	if (memberCents === 0 && couponCents === 0 && !memberFree && !couponFree) {
		return { discountCents: 0, freeShipping: false, source: null, message: null };
	}

	const useMember = memberCents > couponCents || (memberCents === couponCents && memberFree);
	if (useMember && (memberCents > 0 || memberFree)) {
		return {
			discountCents: memberCents,
			freeShipping: memberFree || couponFree,
			source: 'membership',
			message:
				memberCents > 0
					? `${membership.label} — ${(membership.percentOffBps / 100).toFixed(0)}% member savings applied`
					: `${membership.label} — member free shipping applied`
		};
	}

	return {
		discountCents: couponCents,
		freeShipping: couponFree,
		source: couponCents > 0 || couponFree ? 'coupon' : null,
		message: coupon.message
	};
}

/** Platform-funded order discount allocated pro-rata to a line subtotal. */
export function lineSubtotalAfterOrderDiscount(
	lineSubtotalCents: number,
	cartSubtotalCents: number,
	orderDiscountCents: number
): number {
	if (lineSubtotalCents <= 0 || cartSubtotalCents <= 0 || orderDiscountCents <= 0) {
		return lineSubtotalCents;
	}
	const share = lineSubtotalCents / cartSubtotalCents;
	const reduction = Math.floor(orderDiscountCents * share);
	return Math.max(0, lineSubtotalCents - reduction);
}

const DEFAULT_GRACE_DAYS = 7;

export function isMembershipEntitled(
	status: MembershipStatus,
	currentPeriodEnd: Date,
	now: Date = new Date(),
	graceDays: number = DEFAULT_GRACE_DAYS
): boolean {
	if (status === 'active' || status === 'trialing') {
		return currentPeriodEnd >= now;
	}
	if (status === 'past_due') {
		const graceEnd = new Date(currentPeriodEnd);
		graceEnd.setDate(graceEnd.getDate() + graceDays);
		return now <= graceEnd;
	}
	if (status === 'canceled') {
		return currentPeriodEnd >= now;
	}
	return false;
}

export function parseMembershipStatus(raw: string | null | undefined): MembershipStatus {
	if (
		raw === 'trialing' ||
		raw === 'active' ||
		raw === 'past_due' ||
		raw === 'canceled' ||
		raw === 'expired'
	) {
		return raw;
	}
	return 'expired';
}

const MEMBERSHIP_TRANSITIONS: Record<MembershipStatus, MembershipStatus[]> = {
	trialing: ['active', 'expired', 'trialing'],
	active: ['past_due', 'canceled', 'expired', 'active'],
	past_due: ['active', 'expired', 'past_due'],
	canceled: ['expired', 'canceled'],
	expired: ['expired']
};

export function canTransitionMembership(
	from: MembershipStatus,
	to: MembershipStatus
): boolean {
	if (from === to) return true;
	return MEMBERSHIP_TRANSITIONS[from].includes(to);
}