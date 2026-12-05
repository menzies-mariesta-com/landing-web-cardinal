import { ORIGIN } from '$app/env/private';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';

export async function sendPartnershipApprovedEmail(payload: {
	email: string;
	businessName: string;
	onboardingUrl: string;
	sellerDashboardUrl: string;
}): Promise<void> {
	const text = [
		`Your shop "${payload.businessName}" is approved on Cardinal.`,
		``,
		`Finish setup: ${payload.onboardingUrl}`,
		`Seller dashboard: ${payload.sellerDashboardUrl}`,
		``,
		`Listings stay in draft until our team moderates them.`
	].join('\n');

	await sendTransactionalEmail({
		to: payload.email,
		subject: `You're approved to sell on Cardinal`,
		text
	});
}

export function partnershipApprovalUrls(origin = ORIGIN) {
	const base = origin?.replace(/\/$/, '') ?? 'http://localhost:5173';
	return {
		onboardingUrl: `${base}/seller/onboarding`,
		sellerDashboardUrl: `${base}/seller`
	};
}