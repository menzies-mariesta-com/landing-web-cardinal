export type CheckoutPaymentUi = 'cod' | 'bank' | 'card';
export type CheckoutPaymentMethod = 'cod' | 'bank_transfer' | 'stripe';

export const CHECKOUT_PAYMENT_UI_VALUES = ['cod', 'bank', 'card'] as const;

export function parseCheckoutPaymentUi(raw: string): CheckoutPaymentUi | null {
	if (raw === 'cod' || raw === 'bank' || raw === 'card') return raw;
	return null;
}

export function toPaymentMethod(ui: CheckoutPaymentUi): CheckoutPaymentMethod {
	if (ui === 'bank') return 'bank_transfer';
	if (ui === 'card') return 'stripe';
	return 'cod';
}

export type PlacementPaymentValidation =
	| { ok: true; ui: CheckoutPaymentUi; method: CheckoutPaymentMethod }
	| { ok: false; httpStatus: 400 | 501; message: string };

/** Boundary validation for checkout placement (CHK-001 + regional card PSP). */
export function validatePlacementPayment(
	raw: string,
	opts: { cardPaymentsEnabled: boolean }
): PlacementPaymentValidation {
	const ui = parseCheckoutPaymentUi(raw);
	if (!ui) {
		return { ok: false, httpStatus: 400, message: 'Invalid payment method' };
	}
	if (ui === 'card') {
		if (!opts.cardPaymentsEnabled) {
			return {
				ok: false,
				httpStatus: 501,
				message: 'Card payments are not available in this region'
			};
		}
	}
	return { ok: true, ui, method: toPaymentMethod(ui) };
}

/** Server-side guard on persisted payment method values. */
export function assertStoredPaymentMethod(
	method: string,
	opts: { allowStripe: boolean }
): CheckoutPaymentMethod {
	if (method === 'cod' || method === 'bank_transfer') return method;
	if (method === 'stripe' && opts.allowStripe) return 'stripe';
	throw new Error('Invalid payment method');
}
