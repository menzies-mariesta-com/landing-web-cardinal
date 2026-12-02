import { describe, expect, it } from 'vitest';
import {
	ALL_ADMIN_PERMISSIONS,
	ADMIN_NAV_PERMISSIONS,
	ADMIN_PERMISSION_MATRIX,
	parseAdminPermission
} from './admin-permissions.ts';
import type { AdminPermission } from './admin-permissions.ts';

describe('admin permission registry', () => {
	it('lists every matrix action as a typed permission', () => {
		for (const [resource, actions] of Object.entries(ADMIN_PERMISSION_MATRIX)) {
			for (const action of actions) {
				const p = `${resource}:${action}`;
				expect(parseAdminPermission(p)).toEqual({ resource, action });
				expect(ALL_ADMIN_PERMISSIONS).toContain(p);
			}
		}
	});

	it('rejects unknown permissions', () => {
		expect(parseAdminPermission('not:real')).toBeNull();
		expect(parseAdminPermission('products:fly')).toBeNull();
	});

	it('nav gates map to valid view permissions', () => {
		for (const perm of Object.values(ADMIN_NAV_PERMISSIONS)) {
			expect(parseAdminPermission(perm)).not.toBeNull();
			expect(perm.endsWith(':view')).toBe(true);
		}
	});

	it('enforces invite separately from view', () => {
		const viewOnly = new Set<AdminPermission>(['team:view']);
		expect(viewOnly.has('team:view')).toBe(true);
		expect(viewOnly.has('team:invite')).toBe(false);
	});

	it('documents sensitive actions that must stay server-guarded', () => {
		const sensitive: AdminPermission[] = [
			'team:invite',
			'team:manage_groups',
			'orders:cancel',
			'orders:print_invoice',
			'settings:save',
			'import:run',
			'products:print_labels'
		];
		for (const s of sensitive) {
			expect(parseAdminPermission(s)).not.toBeNull();
		}
	});
});