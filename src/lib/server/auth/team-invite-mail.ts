/** Team invite delivery (wire to SMTP in production). */
export async function deliverTeamInvite(payload: {
	email: string;
	inviteUrl: string;
	loginUrl: string;
	providers: { id: string; label: string }[];
	expiresAt: Date;
	message?: string;
}): Promise<void> {
	const providerLines =
		payload.providers.length > 0
			? payload.providers.map((p) => `  · ${p.label}`).join('\n')
			: '  · Email one-time code (passwordless)';

	const body = [
		`You've been invited to help manage Cardinal.`,
		payload.message ? `\nMessage: ${payload.message}\n` : '',
		`Accept: ${payload.inviteUrl}`,
		``,
		`Sign in with the same email (${payload.email}) using:`,
		providerLines,
		`  · Email OTP at: ${payload.loginUrl}`,
		``,
		`Expires: ${payload.expiresAt.toISOString()}`
	].join('\n');

	// eslint-disable-next-line no-console -- until transactional email is wired
	console.info(`[team-invite] ${payload.email}\n${body}`);
}