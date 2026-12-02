import { dev } from '$app/env';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';

/** Deliver OTP for login and two-factor; never logs the code in production. */
export async function deliverAuthOtp(payload: {
	email: string;
	otp: string;
	channel: 'email-otp' | 'two-factor';
	purpose?: string;
}): Promise<void> {
	const purpose =
		payload.purpose === 'sign-in'
			? 'sign in'
			: payload.purpose === 'forget-password'
				? 'reset your password'
				: payload.purpose === 'email-verification'
					? 'verify your email address'
				: payload.channel === 'two-factor'
					? 'verify two-factor'
					: 'verify your email';

	if (process.env.E2E_HARNESS === '1' && process.env.E2E_OTP_FILE) {
		const { appendFileSync } = await import('node:fs');
		appendFileSync(
			process.env.E2E_OTP_FILE,
			`${payload.email}:${payload.otp}\n`,
			'utf8'
		);
	}

	try {
		await sendTransactionalEmail({
			to: payload.email,
			subject: `Cardinal verification code`,
			text: `Your Cardinal code to ${purpose} is ${payload.otp}. It expires shortly. If you did not request this, ignore this email.`
		});
	} catch (e) {
		if (process.env.E2E_HARNESS === '1' && process.env.E2E_OTP_FILE) {
			const { appendFileSync } = await import('node:fs');
			appendFileSync(
				process.env.E2E_OTP_FILE,
				`${payload.email}:${payload.otp}\n`,
				'utf8'
			);
			return;
		}
		if (dev) {
			// eslint-disable-next-line no-console -- dev-only fallback when API key absent
			console.info(`[auth:${payload.channel}] OTP delivery failed; dev hint only for ${payload.email}`);
			return;
		}
		throw e;
	}
}