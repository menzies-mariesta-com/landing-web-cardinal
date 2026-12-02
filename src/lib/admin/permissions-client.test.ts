import { describe, expect, it } from 'vitest';
import { adminCan, adminCanAny } from './permissions-client.ts';
import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

describe('adminCan', () => {
	it('gates single permissions', () => {
		const perms: AdminPermission[] = ['orders:view', 'orders:print_fulfillment'];
		expect(adminCan(perms, 'orders:print_fulfillment')).toBe(true);
		expect(adminCan(perms, 'orders:print_invoice')).toBe(false);
	});

	it('gates any-of lists', () => {
		const perms: AdminPermission[] = ['products:view'];
		expect(adminCanAny(perms, ['products:print_labels', 'products:create'])).toBe(false);
	});
});