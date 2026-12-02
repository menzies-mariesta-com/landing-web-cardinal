import { describe, expect, it } from 'vitest';
import { canTransitionOrder, paymentStatusForMethod } from './order-machine';

describe('order machine', () => {
	it('allows cancel from placed', () => {
		expect(canTransitionOrder('placed', 'cancelled')).toBe(true);
	});
	it('blocks completed → placed', () => {
		expect(canTransitionOrder('completed', 'placed')).toBe(false);
	});
	it('maps COD payment', () => {
		expect(paymentStatusForMethod('cod')).toBe('cod');
		expect(paymentStatusForMethod('bank_transfer')).toBe('unpaid');
	});
});