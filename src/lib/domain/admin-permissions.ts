/** Admin panel resources and actions (source of truth for UI + server enforcement). */

export const ADMIN_PERMISSION_MATRIX = {
	dashboard: ['view'],
	products: ['view', 'create', 'adjust_stock', 'print_labels'],
	categories: ['view', 'save'],
	orders: [
		'view',
		'confirm_payment',
		'ship',
		'cancel',
		'transition',
		'print_receipt',
		'print_invoice',
		'print_fulfillment'
	],
	returns: ['view', 'approve', 'reject'],
	reviews: ['view', 'approve', 'reject', 'reply'],
	promos: ['view', 'create'],
	settings: ['view', 'save'],
	import: ['view', 'run', 'manage_keys'],
	team: ['view', 'invite', 'manage_groups', 'manage_members'],
	featured: ['view', 'save'],
	audit: ['view'],
	partnership: ['view', 'save_plans', 'save_page', 'review_applications'],
	membership: ['view', 'save_plans', 'manage_subs'],
	organizations: ['view', 'create', 'suspend']
} as const;

export type AdminResource = keyof typeof ADMIN_PERMISSION_MATRIX;
export type AdminAction<R extends AdminResource> = (typeof ADMIN_PERMISSION_MATRIX)[R][number];
export type AdminPermission = {
	[R in AdminResource]: `${R}:${AdminAction<R>}`;
}[AdminResource];

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = Object.entries(ADMIN_PERMISSION_MATRIX).flatMap(
	([resource, actions]) => actions.map((action) => `${resource}:${action}` as AdminPermission)
);

export const OWNER_GROUP_SLUG = 'store-owners';

export function parseAdminPermission(permission: string): { resource: AdminResource; action: string } | null {
	const i = permission.indexOf(':');
	if (i < 1) return null;
	const resource = permission.slice(0, i) as AdminResource;
	const action = permission.slice(i + 1);
	if (!(resource in ADMIN_PERMISSION_MATRIX)) return null;
	if (!(ADMIN_PERMISSION_MATRIX[resource] as readonly string[]).includes(action)) return null;
	return { resource, action };
}

export function adminPermission(resource: AdminResource, action: string): AdminPermission | null {
	if (!(ADMIN_PERMISSION_MATRIX[resource] as readonly string[]).includes(action)) return null;
	return `${resource}:${action}` as AdminPermission;
}

/** Nav entries gated by at least view on the resource. */
export const ADMIN_NAV_PERMISSIONS: Record<string, AdminPermission> = {
	'/admin': 'dashboard:view',
	'/admin/products': 'products:view',
	'/admin/categories': 'categories:view',
	'/admin/orders': 'orders:view',
	'/admin/returns': 'returns:view',
	'/admin/reviews': 'reviews:view',
	'/admin/promos': 'promos:view',
	'/admin/settings': 'settings:view',
	'/admin/import': 'import:view',
	'/admin/team': 'team:view',
	'/admin/featured': 'featured:view',
	'/admin/audit': 'audit:view',
	'/admin/partnership': 'partnership:view',
	'/admin/membership': 'membership:view',
	'/admin/organizations': 'organizations:view',
	'/admin/moderation': 'products:view'
} as const satisfies Record<string, AdminPermission>;