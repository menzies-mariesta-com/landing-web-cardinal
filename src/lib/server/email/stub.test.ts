import { describe, expect, it, vi, beforeEach } from 'vitest';

const sendTransactionalEmail = vi.fn().mockResolvedValue(undefined);

vi.mock('./send.ts', () => ({
	sendTransactionalEmail
}));

describe('order transactional email stubs', () => {
	beforeEach(() => {
		sendTransactionalEmail.mockClear();
	});

	it('sendOrderPlacedEmail calls the provider seam', async () => {
		const { sendOrderPlacedEmail } = await import('./stub.ts');
		await sendOrderPlacedEmail('guest@example.com', 'ORD-100');
		expect(sendTransactionalEmail).toHaveBeenCalledWith(
			expect.objectContaining({
				to: 'guest@example.com',
				subject: 'Order ORD-100 received'
			})
		);
	});

	it('sendOrderShippedEmail passes tracking to the provider seam', async () => {
		const { sendOrderShippedEmail } = await import('./stub.ts');
		await sendOrderShippedEmail('guest@example.com', 'ORD-100', 'TRACK-9');
		expect(sendTransactionalEmail).toHaveBeenCalledWith(
			expect.objectContaining({
				to: 'guest@example.com',
				subject: 'Order ORD-100 shipped',
				text: expect.stringContaining('TRACK-9')
			})
		);
	});
});