import type { RequestEvent } from '@sveltejs/kit';

export const EMAIL_PREFS_COOKIE = 'cardinal_tx_email';

/** Whether the browser cookie allows order lifecycle transactional email. */
export function orderTransactionalEmailAllowed(cookie: string | undefined): boolean {
	return parseEmailPrefs(cookie).orderEmails;
}

export function parseEmailPrefs(cookie: string | undefined) {
	if (!cookie) return { orderEmails: true, securityEmails: true };
	try {
		const parsed = JSON.parse(cookie) as { orderEmails?: boolean; securityEmails?: boolean };
		return {
			orderEmails: parsed.orderEmails !== false,
			securityEmails: parsed.securityEmails !== false
		};
	} catch {
		return { orderEmails: true, securityEmails: true };
	}
}

export async function applyEmailPrefsFromForm(event: RequestEvent) {
	const fd = await event.request.formData();
	const orderEmails = fd.get('orderEmails') === '1';
	const securityEmails = fd.get('securityEmails') === '1';
	event.cookies.set(EMAIL_PREFS_COOKIE, JSON.stringify({ orderEmails, securityEmails }), {
		path: '/',
		httpOnly: false,
		sameSite: 'lax',
		secure: !import.meta.env.DEV,
		maxAge: 60 * 60 * 24 * 365
	});
	return { savedEmailPrefs: true as const };
}