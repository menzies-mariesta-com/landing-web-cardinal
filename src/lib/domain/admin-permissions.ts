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
export const SELLER_GROUP_SLUG = 'sellers';

export const ADMIN_GROUP_NAME = 'Admins';
export const ADMIN_GROUP_DESCRIPTION =
	'Oversee the catalog and manage sellers. Cannot change products, stock, or orders.';
export const SELLER_GROUP_NAME = 'Sellers';
export const SELLER_GROUP_DESCRIPTION =
	'Change products, stock, orders, and promotions. Cannot manage sellers.';

export const MIXED_JOB_MESSAGE =
	'Admins manage sellers. Sellers operate the catalog. One set of permissions cannot do both.';

/** Team actions that manage people. Viewing the team page is not one of these. */
export const TEAM_MANAGE_PERMISSIONS = [
	'team:invite',
	'team:manage_groups',
	'team:manage_members'
] as const satisfies readonly AdminPermission[];

/** Catalog mutations. Admins do not receive these. */
export const SELLER_OPERATE_PERMISSIONS = [
	'products:create',
	'products:adjust_stock',
	'products:print_labels',
	'categories:save',
	'orders:confirm_payment',
	'orders:ship',
	'orders:cancel',
	'orders:transition',
	'orders:print_receipt',
	'orders:print_invoice',
	'orders:print_fulfillment',
	'returns:approve',
	'returns:reject',
	'reviews:approve',
	'reviews:reject',
	'reviews:reply',
	'promos:create',
	'import:run',
	'import:manage_keys',
	'featured:save'
] as const satisfies readonly AdminPermission[];

const SELLER_VIEW_PERMISSIONS = [
	'dashboard:view',
	'products:view',
	'categories:view',
	'orders:view',
	'returns:view',
	'reviews:view',
	'promos:view',
	'import:view',
	'featured:view'
] as const satisfies readonly AdminPermission[];

/** Platform admins manage the store and sellers. Catalog operation stays with sellers. */
export const PLATFORM_ADMIN_PERMISSIONS: AdminPermission[] = ALL_ADMIN_PERMISSIONS.filter(
	(permission) => !(SELLER_OPERATE_PERMISSIONS as readonly string[]).includes(permission)
);

export const SELLER_PERMISSIONS: AdminPermission[] = [
	...SELLER_VIEW_PERMISSIONS,
	...SELLER_OPERATE_PERMISSIONS
];

const teamManageSet = new Set<string>(TEAM_MANAGE_PERMISSIONS);
const sellerOperateSet = new Set<string>(SELLER_OPERATE_PERMISSIONS);

/** True when one permission list both manages sellers and operates the catalog. */
export function permissionsMixJobs(permissions: Iterable<string>): boolean {
	let manages = false;
	let operates = false;
	for (const permission of permissions) {
		if (teamManageSet.has(permission)) manages = true;
		if (sellerOperateSet.has(permission)) operates = true;
		if (manages && operates) return true;
	}
	return false;
}

/** Seller when the list can change the catalog. Otherwise Admin. */
export function panelJob(permissions: Iterable<string>): 'admin' | 'seller' {
	for (const permission of permissions) {
		if (sellerOperateSet.has(permission)) return 'seller';
	}
	return 'admin';
}

export function groupJobLabel(slug: string): string {
	if (slug === OWNER_GROUP_SLUG) return 'Admin';
	if (slug === SELLER_GROUP_SLUG) return 'Seller';
	return slug;
}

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