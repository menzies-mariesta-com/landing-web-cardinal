import { error, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
import { isAdminRole, requireUser } from '#lib/server/guards.ts';
import {
	ensureOwnerGroup,
	ensureSellerGroup,
	ensureUserInOwnerGroup,
	getEffectiveAdminPermissions,
	permissionSetHas
} from '#lib/server/admin/permissions.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema.ts';
import { eq } from 'drizzle-orm';

const AUDIT_ON_DENY: ReadonlySet<AdminPermission> = new Set([
	'settings:save',
	'import:run',
	'import:manage_keys',
	'team:invite',
	'team:manage_groups',
	'team:manage_members',
	'orders:confirm_payment',
	'orders:cancel',
	'orders:ship',
	'returns:approve',
	'returns:reject',
	'audit:view',
	'products:create',
	'categories:save',
	'featured:save',
	'promos:create',
	'reviews:approve',
	'reviews:reject'
]);

export async function loadAdminPanelContext(event: RequestEvent) {
	requireUser(event);
	if (!isAdminRole(event.locals.role)) {
		throw redirect(302, `/login?redirect=${encodeURIComponent(event.url.pathname)}`);
	}
	await ensureOwnerGroup();
	await ensureSellerGroup();
	const userId = event.locals.user!.id;
	const [userRow] = await db
		.select({ id: schema.user.id })
		.from(schema.user)
		.where(eq(schema.user.id, userId))
		.limit(1);
	if (!userRow) {
		if (event.url.pathname.startsWith('/api/')) {
			throw error(401, 'Sign in required');
		}
		throw redirect(302, `/login?redirect=${encodeURIComponent(event.url.pathname)}`);
	}
	let permissions = await getEffectiveAdminPermissions(userId, event.locals.role);
	if (permissions.size === 0 && event.locals.role === 'admin') {
		await ensureUserInOwnerGroup(userId);
		permissions = await getEffectiveAdminPermissions(userId, event.locals.role);
	}
	if (permissions.size === 0) {
		throw error(403, 'Your account has no admin permissions. Accept a team invite or contact an owner.');
	}
	event.locals.adminPermissions = permissions;
	return permissions;
}

export async function requireAdminPermission(
	event: RequestEvent,
	permission: AdminPermission,
	opts?: { auditOnDeny?: boolean }
) {
	const perms: Set<AdminPermission> =
		(event.locals.adminPermissions as Set<AdminPermission> | undefined) ??
		(await loadAdminPanelContext(event));
	if (!permissionSetHas(perms, permission)) {
		const audit = opts?.auditOnDeny ?? AUDIT_ON_DENY.has(permission);
		if (audit) {
			await recordAdminAudit({
				actorUserId: event.locals.user?.id ?? null,
				action: 'permission_denied',
				resource: permission,
				detail: { path: event.url.pathname, method: event.request.method }
			});
		}
		throw error(403, 'Forbidden');
	}
}

export async function requireAnyAdminPermission(
	event: RequestEvent,
	permissions: readonly AdminPermission[]
) {
	const perms: Set<AdminPermission> =
		(event.locals.adminPermissions as Set<AdminPermission> | undefined) ??
		(await loadAdminPanelContext(event));
	if (!permissions.some((p) => permissionSetHas(perms, p))) {
		await recordAdminAudit({
			actorUserId: event.locals.user?.id ?? null,
			action: 'permission_denied',
			resource: permissions.join('|'),
			detail: { path: event.url.pathname, method: event.request.method }
		});
		throw error(403, 'Forbidden');
	}
}