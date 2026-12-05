import { pickCheckoutDiscount } from '#lib/domain/membership.ts';
import { evaluateCoupon, type CouponEvaluation } from '#lib/server/checkout/coupon.ts';
import { getActiveMembershipBenefitForUser } from '#lib/server/membership/index.ts';

export type CombinedCheckoutDiscount = {
	discountCents: number;
	freeShipping: boolean;
	couponMessage: string | null;
	discountSource: 'membership' | 'coupon' | null;
};

export async function evaluateCheckoutDiscount(
	userId: string | undefined,
	couponCode: string | undefined,
	subtotalCents: number
): Promise<CombinedCheckoutDiscount> {
	const coupon: CouponEvaluation = await evaluateCoupon(couponCode, subtotalCents);
	const benefit = await getActiveMembershipBenefitForUser(userId);
	if (!benefit) {
		return {
			discountCents: coupon.discountCents,
			freeShipping: coupon.freeShipping,
			couponMessage: coupon.message,
			discountSource: coupon.discountCents > 0 || coupon.freeShipping ? 'coupon' : null
		};
	}
	const picked = pickCheckoutDiscount(
		subtotalCents,
		{
			percentOffBps: benefit.percentOffBps,
			maxDiscountCents: benefit.maxDiscountCents,
			freeShipping: benefit.freeShipping,
			label: benefit.planName
		},
		{
			discountCents: coupon.discountCents,
			freeShipping: coupon.freeShipping,
			message: coupon.message
		}
	);
	return {
		discountCents: picked.discountCents,
		freeShipping: picked.freeShipping,
		couponMessage: picked.message,
		discountSource: picked.source
	};
}