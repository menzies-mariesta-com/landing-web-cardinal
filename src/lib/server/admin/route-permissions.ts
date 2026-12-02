import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

/** Maps admin URL prefixes to minimum view permission (enforced in layout child loads). */
export const ADMIN_ROUTE_VIEW: { prefix: string; permission: AdminPermission }[] = [
	{ prefix: '/admin/team', permission: 'team:view' },
	{ prefix: '/admin/products', permission: 'products:view' },
	{ prefix: '/admin/categories', permission: 'categories:view' },
	{ prefix: '/admin/orders', permission: 'orders:view' },
	{ prefix: '/admin/returns', permission: 'returns:view' },
	{ prefix: '/admin/reviews', permission: 'reviews:view' },
	{ prefix: '/admin/promos', permission: 'promos:view' },
	{ prefix: '/admin/settings', permission: 'settings:view' },
	{ prefix: '/admin/import', permission: 'import:view' },
	{ prefix: '/admin/featured', permission: 'featured:view' },
	{ prefix: '/admin/audit', permission: 'audit:view' },
	{ prefix: '/admin', permission: 'dashboard:view' }
];

export function viewPermissionForPath(pathname: string): AdminPermission {
	const match = ADMIN_ROUTE_VIEW.find(
		(r) => pathname === r.prefix || (r.prefix !== '/admin' && pathname.startsWith(`${r.prefix}/`))
	);
	return match?.permission ?? 'dashboard:view';
}