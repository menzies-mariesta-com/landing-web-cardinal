export type ShippingRules = {
	type: 'flat' | 'free_threshold' | 'weight';
	amountCents?: number;
	freeOverCents?: number;
	perKgCents?: number;
};

/** Pure shipping quote from method rules (used in checkout preview and tests). */
export function quoteShippingCents(
	rules: ShippingRules,
	subtotalCents: number,
	totalWeightGrams: number
): number {
	if (
		rules.type === 'free_threshold' &&
		rules.freeOverCents != null &&
		subtotalCents >= rules.freeOverCents
	) {
		return 0;
	}
	if (rules.type === 'flat') return rules.amountCents ?? 0;
	if (rules.type === 'weight') {
		const kg = Math.ceil(totalWeightGrams / 1000);
		return kg * (rules.perKgCents ?? 0);
	}
	return rules.amountCents ?? 0;
}
