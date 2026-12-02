import { describe, expect, it } from 'vitest';
import { validateMmAddress } from '#lib/account/mm-address.ts';
import { resolveCheckoutGuestEmail } from '#lib/domain/checkout-guest-email.ts';
import { validatePlacementPayment } from '#lib/domain/checkout-payment.ts';
import { validateQty } from '#lib/storefront/form-validation.ts';
import { STOREFRONT_ROUTE_TEST_CONTRACTS } from '#lib/testing/storefront-route-contracts.ts';

describe('TST action-test: storefront form actions', () => {
	it('every route documents its action names', () => {
		for (const c of STOREFRONT_ROUTE_TEST_CONTRACTS) {
			expect(Array.isArray(c.actionNames)).toBe(true);
		}
		const cart = STOREFRONT_ROUTE_TEST_CONTRACTS.find((c) => c.path === '/cart')!;
		expect(cart.actionNames).toEqual(['update', 'remove']);
		const checkout = STOREFRONT_ROUTE_TEST_CONTRACTS.find((c) => c.path === '/checkout')!;
		expect(checkout.actionNames).toEqual(['place']);
	});

	it('cart update/remove guard qty via shared validation', () => {
		expect(validateQty(0)?.message).toMatch(/at least/);
		expect(validateQty(2)).toBeNull();
	});

	it('checkout place rejects unknown payment', () => {
		const r = validatePlacementPayment('crypto', { cardPaymentsEnabled: true });
		expect(r.ok).toBe(false);
		expect(validatePlacementPayment('cod', { cardPaymentsEnabled: false }).ok).toBe(true);
	});

	it('checkout place validates MM address and guest email', () => {
		const addr = validateMmAddress({
			line1: '',
			city: 'Yangon',
			postal: '11181',
			country: 'MM'
		});
		expect(addr.ok).toBe(false);
		const guest = resolveCheckoutGuestEmail({
			userEmail: undefined,
			formEmail: '',
			skipGuestVerification: false,
			guestVerifyOptionalEnabled: true
		});
		expect(guest.ok).toBe(false);
		const guestOk = resolveCheckoutGuestEmail({
			userEmail: undefined,
			formEmail: 'guest@example.com',
			skipGuestVerification: false,
			guestVerifyOptionalEnabled: true
		});
		expect(guestOk.ok).toBe(true);
	});
});