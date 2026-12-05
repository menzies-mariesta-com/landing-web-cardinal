import { describe, expect, it, vi, beforeEach } from 'vitest';

const { sendTransactionalEmail } = vi.hoisted(() => ({
	sendTransactionalEmail: vi.fn().mockResolvedValue(undefined)
}));

vi.mock('#lib/server/email/send.ts', () => ({
	sendTransactionalEmail
}));

vi.mock('#lib/server/http/rate-limit-response.ts', () => ({
	assertRateLimit: vi.fn(),
	clientRateLimitKey: vi.fn(() => 'contact-submit:test')
}));

vi.mock('#lib/server/rate-limit.ts', () => ({
	rateLimit: vi.fn(() => true)
}));

import { submitSupportRequest } from './submit-support-request.ts';
import { assertRateLimit } from '#lib/server/http/rate-limit-response.ts';
import { CONTACT_MIN_MESSAGE } from '#lib/domain/contact.ts';

function form(entries: Record<string, string>): FormData {
	const fd = new FormData();
	for (const [k, v] of Object.entries(entries)) fd.set(k, v);
	return fd;
}

const validMessage = 'x'.repeat(CONTACT_MIN_MESSAGE);
const baseFields = {
	name: 'Ada',
	email: 'ada@example.com',
	topic: 'other',
	message: validMessage
};

describe('submitSupportRequest', () => {
	beforeEach(() => {
		sendTransactionalEmail.mockClear();
		vi.mocked(assertRateLimit).mockImplementation(() => undefined);
	});

	it('sends support and confirmation emails on valid input', async () => {
		const result = await submitSupportRequest(
			new Request('http://localhost/contact'),
			form(baseFields)
		);
		expect(result.ok).toBe(true);
		expect(sendTransactionalEmail).toHaveBeenCalledTimes(2);
		expect(sendTransactionalEmail.mock.calls[0][0].to).toBe('cardinal@mariesta.com');
		expect(sendTransactionalEmail.mock.calls[0][0].replyTo).toBe('ada@example.com');
	});

	it('silently succeeds on honeypot', async () => {
		const result = await submitSupportRequest(
			new Request('http://localhost/contact'),
			form({ ...baseFields, company: 'bots' })
		);
		expect(result.ok).toBe(true);
		expect(sendTransactionalEmail).not.toHaveBeenCalled();
	});

	it('returns validation errors', async () => {
		const result = await submitSupportRequest(
			new Request('http://localhost/contact'),
			form({ name: '', email: 'bad', topic: 'x', message: 'hi' })
		);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.status).toBe(400);
			expect(result.fieldErrors).toBeDefined();
		}
	});

	it('returns 429 when rate limited', async () => {
		vi.mocked(assertRateLimit).mockImplementation(() => {
			throw new Error('rate');
		});
		const result = await submitSupportRequest(
			new Request('http://localhost/contact'),
			form(baseFields)
		);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.status).toBe(429);
	});
});