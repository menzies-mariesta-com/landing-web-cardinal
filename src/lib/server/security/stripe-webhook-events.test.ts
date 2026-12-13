import { describe, expect, it } from 'vitest';
import { hashWebhookPayload } from './stripe-webhook-events.ts';

describe('hashWebhookPayload', () => {
	it('is stable for the same body', () => {
		expect(hashWebhookPayload('{}')).toBe(hashWebhookPayload('{}'));
	});
});