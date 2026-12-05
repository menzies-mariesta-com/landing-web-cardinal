import { MARIESTA_SUPPORT_EMAIL } from '#lib/domain/policies.ts';
import {
	buildConfirmationEmailPayload,
	buildSupportEmailPayload,
	parseContactFormData,
	type ContactFormFields
} from '#lib/domain/contact.ts';
import { sendTransactionalEmail } from '#lib/server/email/send.ts';
import { assertRateLimit, clientRateLimitKey } from '#lib/server/http/rate-limit-response.ts';
import { sanitizeUserPromptInput } from '#lib/server/security/prompt-guard.ts';

export type SubmitSupportResult =
	| { ok: true }
	| { ok: false; status: 400 | 429 | 502; message: string; fields?: ContactFormFields; fieldErrors?: Record<string, string> };

export async function submitSupportRequest(
	request: Request,
	fd: FormData
): Promise<SubmitSupportResult> {
	try {
		assertRateLimit(clientRateLimitKey(request, 'contact-submit'), 5, 3_600_000);
	} catch {
		return {
			ok: false,
			status: 429,
			message: 'Too many messages sent. Wait an hour and try again, or email us directly.'
		};
	}

	const { fields, errors, honeypotFilled } = parseContactFormData(fd);

	if (honeypotFilled) {
		return { ok: true };
	}

	const guarded = sanitizeUserPromptInput(fields.message);
	if (!guarded.ok) {
		return {
			ok: false,
			status: 400,
			message: 'Message could not be sent. Remove unusual instructions or scripts and try again.',
			fields,
			fieldErrors: { message: 'Message content blocked' }
		};
	}
	fields.message = guarded.value;

	if (Object.keys(errors).length > 0) {
		return {
			ok: false,
			status: 400,
			message: 'Check the highlighted fields and try again.',
			fields,
			fieldErrors: errors
		};
	}

	const support = buildSupportEmailPayload(fields);
	const confirm = buildConfirmationEmailPayload(fields);

	try {
		await sendTransactionalEmail({
			to: MARIESTA_SUPPORT_EMAIL,
			subject: support.subject,
			text: support.text,
			replyTo: support.replyTo
		});
		await sendTransactionalEmail({
			to: fields.email,
			subject: confirm.subject,
			text: confirm.text
		});
	} catch (e) {
		const detail = e instanceof Error ? e.message : 'Send failed';
		return {
			ok: false,
			status: 502,
			message: `We could not send your message (${detail}). Try again or email ${MARIESTA_SUPPORT_EMAIL}.`,
			fields
		};
	}

	return { ok: true };
}