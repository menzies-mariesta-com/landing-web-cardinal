import { describe, expect, it } from 'vitest';
import { STORE_RETURN_WINDOW_DAYS, storeReturnIneligibleReason } from './policies.ts';

describe('storeReturnIneligibleReason', () => {
	it('blocks returns after the store window', () => {
		const delivered = new Date('2025-01-01T12:00:00Z');
		const now = new Date('2025-01-10T12:00:00Z');
		const reason = storeReturnIneligibleReason(delivered, now);
		expect(reason).toContain(String(STORE_RETURN_WINDOW_DAYS));
	});

	it('allows returns inside the store window', () => {
		const delivered = new Date('2025-01-01T12:00:00Z');
		const now = new Date('2025-01-05T12:00:00Z');
		expect(storeReturnIneligibleReason(delivered, now)).toBeNull();
	});
});