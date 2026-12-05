import { dev } from '$app/env';
import { TRANSACTIONAL_EMAIL_FROM, TRANSACTIONAL_EMAIL_API_KEY } from '$app/env/private';

export type SendEmailInput = {
	to: string;
	subject: string;
	text: string;
	html?: string;
	/** Buyer or requester address for support inbox reply threading. */
	replyTo?: string;
};

/** Send via Resend-compatible HTTP API when configured; otherwise log in dev only. */
export async function sendTransactionalEmail(input: SendEmailInput): Promise<void> {
	const apiKey = TRANSACTIONAL_EMAIL_API_KEY?.trim();
	const from = TRANSACTIONAL_EMAIL_FROM?.trim() || 'Cardinal <orders@localhost>';

	if (!apiKey) {
		if (dev) {
			// eslint-disable-next-line no-console -- dev fallback until provider is configured
			console.info(`[email:dev] to=${input.to} subject=${input.subject}\n${input.text}`);
			return;
		}
		throw new Error('TRANSACTIONAL_EMAIL_API_KEY is not configured');
	}

	const res = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${apiKey}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			from,
			to: [input.to],
			subject: input.subject,
			text: input.text,
			html: input.html ?? `<pre>${input.text}</pre>`,
			...(input.replyTo?.trim() ? { reply_to: input.replyTo.trim() } : {})
		})
	});

	const status = res.status;
	const accepted = status === 200 || status === 201 || status === 202;
	if (!accepted) {
		const body = await res.text();
		throw new Error(`Transactional email failed (${status}): ${body.slice(0, 200)}`);
	}
}