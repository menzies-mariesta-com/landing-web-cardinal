import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_ADMIN_PERMISSIONS, type AdminPermission } from '#lib/domain/admin-permissions.ts';

const surfaces = JSON.parse(
	readFileSync(join(import.meta.dirname, '../../../scripts/backlog-surfaces.json'), 'utf8')
);
const backlogPerms = surfaces.adminPermissions as string[];

describe('admin permission roadmap (SEC-perm / AUTHZ)', () => {
	it('backlog permission slugs are known admin permissions', () => {
		const known = new Set(ALL_ADMIN_PERMISSIONS);
		for (const perm of backlogPerms) {
			expect(known.has(perm as AdminPermission)).toBe(true);
		}
	});

	it('server and UI enforce permissions', () => {
		const guards = readFileSync(join(import.meta.dirname, '../server/admin/guards.ts'), 'utf8');
		const ifCan = readFileSync(
			join(import.meta.dirname, '../components/admin/AdminIfCan.svelte'),
			'utf8'
		);
		expect(guards).toContain('requireAdminPermission');
		expect(ifCan).toContain('adminPermissions');
	});
});