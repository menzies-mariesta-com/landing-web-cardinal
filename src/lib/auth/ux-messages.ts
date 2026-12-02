const OAUTH_ERROR_MAP: Record<string, string> = {
	access_denied: 'Sign-in was cancelled. Try again or pick another method.',
	invalid_request: 'That sign-in link expired. Start again from the login page.',
	oauth_error: 'We could not finish connecting your account. Try again in a moment.',
	account_not_linked: 'This email is already tied to another sign-in method. Use your original provider.',
	email_not_verified: 'Verify your email before signing in with this provider.'
};

export function friendlyOAuthMessage(raw: string | null | undefined): string | null {
	if (!raw) return null;
	const key = raw.trim().toLowerCase().replace(/\s+/g, '_');
	return OAUTH_ERROR_MAP[key] ?? 'We could not complete sign-in. Try again or use an email code.';
}

export function friendlyRateLimitMessage(detail?: string | null): string {
	return (
		detail?.trim() ||
		'Too many attempts. Wait a few minutes before trying again, or contact support if this persists.'
	);
}

export const TWO_FACTOR_RECOVERY_BLURB =
	'Lost your authenticator? Use a one-time backup code from Security, or reset access via Forgot password and email OTP.';