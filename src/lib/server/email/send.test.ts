import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

vi.mock('$app/env', () => ({ dev: false }));

const apiKey = 're_test_key';
const from = 'Cardinal <orders@test.example>';

vi.mock('$app/env/private', () => ({
	TRANSACTIONAL_EMAIL_API_KEY: apiKey,
	TRANSACTIONAL_EMAIL_FROM: from
}));

describe('sendTransactionalEmail', () => {
	const fetchMock = vi.fn();

	beforeEach(() => {
		fetchMock.mockReset();
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('accepts Resend HTTP 202 as success', async () => {
		fetchMock.mockResolvedValue(
			new Response(JSON.stringify({ id: 'queued' }), { status: 202 })
		);
		const { sendTransactionalEmail } = await import('./send.ts');
		await expect(
			sendTransactionalEmail({
				to: 'buyer@example.com',
				subject: 'Test',
				text: 'Body'
			})
		).resolves.toBeUndefined();
		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.resend.com/emails',
			expect.objectContaining({ method: 'POST' })
		);
	});

	it('throws when provider returns a non-success status', async () => {
		fetchMock.mockResolvedValue(new Response('bad', { status: 422 }));
		const { sendTransactionalEmail } = await import('./send.ts');
		await expect(
			sendTransactionalEmail({
				to: 'buyer@example.com',
				subject: 'Test',
				text: 'Body'
			})
		).rejects.toThrow(/422/);
	});
});