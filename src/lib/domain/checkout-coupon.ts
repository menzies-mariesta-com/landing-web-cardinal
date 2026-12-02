/** Resolve a single promo code; reject incompatible stacking across cart + checkout inputs. */
export function resolveCheckoutCouponCode(
	cartCoupon: string | null | undefined,
	checkoutCoupon: string | null | undefined
): { code: string | undefined; stackingError: string | null } {
	const cart = cartCoupon?.trim().toUpperCase() || undefined;
	const checkout = checkoutCoupon?.trim().toUpperCase() || undefined;

	if (cart && checkout && cart !== checkout) {
		return {
			code: undefined,
			stackingError: 'Only one promo code can be applied per order'
		};
	}

	return { code: checkout ?? cart, stackingError: null };
}
