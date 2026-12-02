import { describe, expect, it } from 'vitest';
import {
	assertStoredPaymentMethod,
	parseCheckoutPaymentUi,
	toPaymentMethod,
	validatePlacementPayment
} from './checkout-payment.ts';

describe('checkout payment', () => {
	it('accepts cod, bank, and card', () => {
		expect(parseCheckoutPaymentUi('cod')).toBe('cod');
		expect(parseCheckoutPaymentUi('bank')).toBe('bank');
		expect(parseCheckoutPaymentUi('card')).toBe('card');
		expect(toPaymentMethod('bank')).toBe('bank_transfer');
		expect(toPaymentMethod('card')).toBe('stripe');
	});

	it('rejects unknown methods with 400', () => {
		expect(parseCheckoutPaymentUi('stripe')).toBeNull();
		expect(parseCheckoutPaymentUi('bank_transfer')).toBeNull();
		expect(parseCheckoutPaymentUi('')).toBeNull();
		const r = validatePlacementPayment('bitcoin', { cardPaymentsEnabled: true });
		expect(r.ok).toBe(false);
		if (!r.ok) expect(r.httpStatus).toBe(400);
	});

	it('rejects card when PSP disabled with 501', () => {
		const r = validatePlacementPayment('card', { cardPaymentsEnabled: false });
		expect(r.ok).toBe(false);
		if (!r.ok) expect(r.httpStatus).toBe(501);
	});

	it('allows cod and bank regardless of card flag', () => {
		expect(validatePlacementPayment('cod', { cardPaymentsEnabled: false }).ok).toBe(true);
		expect(validatePlacementPayment('bank', { cardPaymentsEnabled: false }).ok).toBe(true);
	});

	it('assertStoredPaymentMethod guards persisted values', () => {
		expect(assertStoredPaymentMethod('cod', { allowStripe: false })).toBe('cod');
		expect(assertStoredPaymentMethod('bank_transfer', { allowStripe: false })).toBe(
			'bank_transfer'
		);
		expect(() => assertStoredPaymentMethod('stripe', { allowStripe: false })).toThrow();
	});
});
