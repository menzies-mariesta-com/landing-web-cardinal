/** Pure checkout total composition (catalog amounts are USD cents). */
export function composeCheckoutTotalCents(input: {
	subtotalCents: number;
	discountCents: number;
	shippingCents: number;
	taxCents: number;
	codFeeCents: number;
}): number {
	const taxable = Math.max(0, input.subtotalCents - input.discountCents);
	return Math.max(0, taxable + input.shippingCents + input.taxCents + input.codFeeCents);
}

export function codFeeCentsForMethod(
	paymentMethod: 'cod' | 'bank_transfer' | 'stripe',
	configuredCodFeeCents: number
): number {
	if (paymentMethod !== 'cod') return 0;
	return Math.max(0, configuredCodFeeCents);
}
