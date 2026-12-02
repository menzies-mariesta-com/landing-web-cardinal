import { describe, expect, it } from 'vitest';
import { resolveCheckoutGuestEmail } from './checkout-guest-email.ts';

describe('resolveCheckoutGuestEmail', () => {
	it('allows guest checkout with optional verify skipped', () => {
		const r = resolveCheckoutGuestEmail({
			userEmail: undefined,
			formEmail: 'guest@example.com',
			skipGuestVerification: true,
			guestVerifyOptionalEnabled: true
		});
		expect(r.ok).toBe(true);
		if (r.ok) expect(r.email).toBe('guest@example.com');
	});
});
