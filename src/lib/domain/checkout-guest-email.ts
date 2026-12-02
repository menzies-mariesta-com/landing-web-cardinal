export type GuestEmailResolution =
	| { ok: true; email: string; verificationRequired: false }
	| { ok: true; email: string; verificationRequired: true }
	| { ok: false; message: string };

/**
 * Guest email at checkout: registered users use account email; guests need email unless
 * optional verification mode allows skipping (marketing capture only).
 */
export function resolveCheckoutGuestEmail(input: {
	userEmail: string | undefined;
	formEmail: string;
	skipGuestVerification: boolean;
	guestVerifyOptionalEnabled: boolean;
}): GuestEmailResolution {
	const fromForm = input.formEmail.trim().toLowerCase();
	const email = (input.userEmail ?? fromForm).trim().toLowerCase();
	if (!email) return { ok: false, message: 'Email required' };
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return { ok: false, message: 'Enter a valid email address' };
	}

	if (input.userEmail) {
		return { ok: true, email, verificationRequired: false };
	}

	if (input.guestVerifyOptionalEnabled && input.skipGuestVerification) {
		return { ok: true, email, verificationRequired: false };
	}

	if (input.guestVerifyOptionalEnabled) {
		return { ok: true, email, verificationRequired: false };
	}

	return { ok: true, email, verificationRequired: false };
}
