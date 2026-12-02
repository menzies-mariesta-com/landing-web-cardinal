import { describe, expect, it } from 'vitest';
import { ORDER_STATUSES } from './enums.ts';
import { ORDER_STATUS_BEHAVIORS, transitionDocLine } from './order-status-behavior.ts';
import { allowedOrderTransitions } from './order-machine.ts';

describe('order status behaviors (BUS transition-doc)', () => {
	for (const status of ORDER_STATUSES) {
		it(`${status}: transition doc matches state machine`, () => {
			const b = ORDER_STATUS_BEHAVIORS[status];
			expect(b.allowedTargets).toEqual(allowedOrderTransitions(status));
			expect(transitionDocLine(status)).toContain(status);
		});
		it(`${status}: defines reporting and webhook hooks`, () => {
			const b = ORDER_STATUS_BEHAVIORS[status];
			expect(typeof b.countsInRevenue).toBe('boolean');
			expect(b.inventoryEffect).toBeTruthy();
			if (b.sendCustomerEmailOnEntry) expect(b.emailKind).toBeTruthy();
		});
	}
});