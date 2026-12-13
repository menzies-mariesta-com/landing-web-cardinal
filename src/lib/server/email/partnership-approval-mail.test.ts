import { describe, expect, it, vi, beforeEach } from 'vitest';

const sendTransactionalEmail = vi.fn().mockResolvedValue(undefined);

vi.mock('./send.ts', () => ({
	sendTransactionalEmail
}));

vi.mock('$app/env/private', () => ({
	ORIGIN: 'https://shop.test'
}));

describe('sendPartnershipApprovedEmail', () => {
	beforeEach(() => {
		sendTransactionalEmail.mockClear();
	});

	it('sends onboarding and dashboard links', async () => {
		const { sendPartnershipApprovedEmail, partnershipApprovalUrls } = await import(
			'./partnership-approval-mail.ts'
		);
		const urls = partnershipApprovalUrls();
		await sendPartnershipApprovedEmail({
			email: 'seller@example.com',
			businessName: 'Zarni Crafts',
			...urls
		});
		expect(sendTransactionalEmail).toHaveBeenCalledWith(
			expect.objectContaining({
				to: 'seller@example.com',
				subject: expect.stringContaining('approved'),
				text: expect.stringContaining('https://shop.test/seller/onboarding')
			})
		);
	});
});