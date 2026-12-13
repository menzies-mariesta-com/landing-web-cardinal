import { describe, expect, it } from 'vitest';
import {
	canTransitionMembership,
	isMembershipEntitled,
	lineSubtotalAfterOrderDiscount,
	membershipDiscountCents,
	pickCheckoutDiscount
} from '#lib/domain/membership.ts';

describe('membershipDiscountCents', () => {
	it('applies percent with cap', () => {
		expect(membershipDiscountCents(10_000, 1000, 500)).toBe(500);
		expect(membershipDiscountCents(10_000, 1000, null)).toBe(1000);
	});
});

describe('pickCheckoutDiscount', () => {
	const member = {
		percentOffBps: 1000,
		maxDiscountCents: null,
		freeShipping: false,
		label: 'Plus'
	};

	it('prefers greater savings', () => {
		const pick = pickCheckoutDiscount(10_000, member, {
			discountCents: 500,
			freeShipping: false,
			message: '5% off'
		});
		expect(pick.source).toBe('membership');
		expect(pick.discountCents).toBe(1000);
	});

	it('uses coupon when larger', () => {
		const pick = pickCheckoutDiscount(10_000, member, {
			discountCents: 2000,
			freeShipping: false,
			message: 'Big promo'
		});
		expect(pick.source).toBe('coupon');
		expect(pick.discountCents).toBe(2000);
	});
});

describe('lineSubtotalAfterOrderDiscount', () => {
	it('splits discount pro-rata', () => {
		const a = lineSubtotalAfterOrderDiscount(3000, 10_000, 1000);
		const b = lineSubtotalAfterOrderDiscount(7000, 10_000, 1000);
		expect(a + b).toBe(9000);
	});
});

describe('canTransitionMembership', () => {
	it('allows invoice recovery', () => {
		expect(canTransitionMembership('past_due', 'active')).toBe(true);
	});

	it('blocks expired to active without re-subscribe path', () => {
		expect(canTransitionMembership('expired', 'active')).toBe(false);
	});
});

describe('isMembershipEntitled', () => {
	const future = new Date('2030-01-01');
	const past = new Date('2020-01-01');

	it('honors active period', () => {
		expect(isMembershipEntitled('active', future, new Date('2025-01-01'))).toBe(true);
		expect(isMembershipEntitled('active', past, new Date('2025-01-01'))).toBe(false);
	});

	it('grace for past_due', () => {
		const periodEnd = new Date('2025-01-01');
		expect(isMembershipEntitled('past_due', periodEnd, new Date('2025-01-05'))).toBe(true);
		expect(isMembershipEntitled('past_due', periodEnd, new Date('2025-01-20'))).toBe(false);
	});
});