import { describe, expect, it } from 'vitest';
import { codFeeCentsForMethod, composeCheckoutTotalCents } from './checkout-totals.ts';

describe('checkout totals', () => {
	it('adds COD fee only for cod payment', () => {
		expect(codFeeCentsForMethod('cod', 250)).toBe(250);
		expect(codFeeCentsForMethod('bank_transfer', 250)).toBe(0);
	});

	it('composes total with discount and fees', () => {
		expect(
			composeCheckoutTotalCents({
				subtotalCents: 10_000,
				discountCents: 1_000,
				shippingCents: 500,
				taxCents: 200,
				codFeeCents: 250
			})
		).toBe(9_950);
	});
});
