import { formatMoney } from '#lib/format.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';

export type CouponEvaluation = {
	discountCents: number;
	freeShipping: boolean;
	message: string | null;
};

export async function evaluateCoupon(
	code: string | undefined,
	subtotalCents: number
): Promise<CouponEvaluation> {
	if (!code?.trim()) {
		return { discountCents: 0, freeShipping: false, message: null };
	}

	const normalized = code.trim().toUpperCase();
	const [coupon] = await db
		.select()
		.from(s.coupon)
		.where(and(eq(s.coupon.code, normalized), eq(s.coupon.isActive, 1)));

	if (!coupon) {
		return { discountCents: 0, freeShipping: false, message: 'Promo code not recognized' };
	}
	if (coupon.minSubtotalCents > subtotalCents) {
		return {
			discountCents: 0,
			freeShipping: false,
			message: `Minimum order ${formatMoney(coupon.minSubtotalCents, 'USD')} not met`
		};
	}
	if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
		return {
			discountCents: 0,
			freeShipping: false,
			message: 'Promo code has reached its usage limit'
		};
	}
	const now = new Date();
	if (coupon.startsAt && coupon.startsAt > now) {
		return { discountCents: 0, freeShipping: false, message: 'Promo code is not active yet' };
	}
	if (coupon.endsAt && coupon.endsAt < now) {
		return { discountCents: 0, freeShipping: false, message: 'Promo code has expired' };
	}

	if (coupon.type === 'free_shipping') {
		return { discountCents: 0, freeShipping: true, message: 'Free shipping applied' };
	}
	if (coupon.type === 'percent') {
		const discountCents = Math.floor((subtotalCents * coupon.value) / 100);
		return { discountCents, freeShipping: false, message: `${coupon.value}% off applied` };
	}
	if (coupon.type === 'fixed') {
		const discountCents = Math.min(subtotalCents, coupon.value);
		return {
			discountCents,
			freeShipping: false,
			message: `Save ${formatMoney(discountCents, 'USD')}`
		};
	}
	return { discountCents: 0, freeShipping: false, message: null };
}

export async function applyCoupon(
	code: string | undefined,
	subtotalCents: number
): Promise<number> {
	const { discountCents } = await evaluateCoupon(code, subtotalCents);
	return discountCents;
}

export async function incrementCouponUsage(code: string) {
	await db
		.update(s.coupon)
		.set({ usedCount: sql`${s.coupon.usedCount} + 1` })
		.where(eq(s.coupon.code, code.toUpperCase()));
}
