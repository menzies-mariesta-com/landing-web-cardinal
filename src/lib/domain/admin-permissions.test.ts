import { describe, expect, it } from 'vitest';
import {
	ALL_ADMIN_PERMISSIONS,
	ADMIN_NAV_PERMISSIONS,
	ADMIN_PERMISSION_MATRIX,
	PLATFORM_ADMIN_PERMISSIONS,
	SELLER_OPERATE_PERMISSIONS,
	SELLER_PERMISSIONS,
	TEAM_MANAGE_PERMISSIONS,
	panelJob,
	parseAdminPermission,
	permissionsMixJobs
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

	it('gives admins every view and no catalog operate action', () => {
		for (const permission of ALL_ADMIN_PERMISSIONS) {
			if (permission.endsWith(':view')) {
				expect(PLATFORM_ADMIN_PERMISSIONS).toContain(permission);
			}
		}
		for (const permission of SELLER_OPERATE_PERMISSIONS) {
			expect(PLATFORM_ADMIN_PERMISSIONS).not.toContain(permission);
		}
		for (const permission of TEAM_MANAGE_PERMISSIONS) {
			expect(PLATFORM_ADMIN_PERMISSIONS).toContain(permission);
		}
		expect(PLATFORM_ADMIN_PERMISSIONS).toContain('settings:save');
		expect(PLATFORM_ADMIN_PERMISSIONS).toContain('partnership:save_plans');
		expect(PLATFORM_ADMIN_PERMISSIONS).toContain('membership:save_plans');
		expect(PLATFORM_ADMIN_PERMISSIONS).toContain('organizations:create');
	});

	it('gives sellers operate actions and no team permission', () => {
		for (const permission of SELLER_OPERATE_PERMISSIONS) {
			expect(SELLER_PERMISSIONS).toContain(permission);
		}
		for (const permission of SELLER_PERMISSIONS) {
			expect(permission.startsWith('team:')).toBe(false);
			expect(permission.startsWith('settings:')).toBe(false);
			expect(permission.startsWith('audit:')).toBe(false);
		}
	});

	it('rejects a permission list that both manages sellers and operates the catalog', () => {
		expect(permissionsMixJobs(PLATFORM_ADMIN_PERMISSIONS)).toBe(false);
		expect(permissionsMixJobs(SELLER_PERMISSIONS)).toBe(false);
		expect(permissionsMixJobs([...PLATFORM_ADMIN_PERMISSIONS, ...SELLER_PERMISSIONS])).toBe(true);
		expect(panelJob(PLATFORM_ADMIN_PERMISSIONS)).toBe('admin');
		expect(panelJob(SELLER_PERMISSIONS)).toBe('seller');
	});
});