/** Seller dashboard permissions (org-scoped). */

export const SELLER_PERMISSION_MATRIX = {
	dashboard: ['view'],
	products: ['view', 'create', 'adjust_stock'],
	orders: ['view', 'ship'],
	payouts: ['view'],
	settings: ['view', 'save'],
	team: ['view', 'invite'],
	disputes: ['view', 'reply']
} as const;

export type SellerResource = keyof typeof SELLER_PERMISSION_MATRIX;
export type SellerAction<R extends SellerResource> = (typeof SELLER_PERMISSION_MATRIX)[R][number];
export type SellerPermission = {
	[R in SellerResource]: `${R}:${SellerAction<R>}`;
}[SellerResource];

export const ALL_SELLER_PERMISSIONS: SellerPermission[] = Object.entries(SELLER_PERMISSION_MATRIX).flatMap(
	([resource, actions]) => actions.map((action) => `${resource}:${action}` as SellerPermission)
);

export const SELLER_OWNER_PERMISSIONS: SellerPermission[] = [...ALL_SELLER_PERMISSIONS];

export const SELLER_STAFF_DEFAULT: SellerPermission[] = [
	'dashboard:view',
	'products:view',
	'orders:view',
	'orders:ship'
];

/** Boxes checked on a new seller plan. Matches the seeded Starter tier. */
export const SELLER_PLAN_STARTER: SellerPermission[] = [
	'dashboard:view',
	'products:view',
	'products:create',
	'products:adjust_stock',
	'orders:view',
	'orders:ship',
	'settings:view'
];

export const SELLER_NAV_PERMISSIONS: Record<string, SellerPermission> = {
	'/seller': 'dashboard:view',
	'/seller/products': 'products:view',
	'/seller/orders': 'orders:view',
	'/seller/payouts': 'payouts:view',
	'/seller/settings': 'settings:view',
	'/seller/team': 'team:view',
	'/seller/disputes': 'disputes:view'
} as const satisfies Record<string, SellerPermission>;

export function parseSellerPermission(permission: string): { resource: SellerResource; action: string } | null {
	const i = permission.indexOf(':');
	if (i < 1) return null;
	const resource = permission.slice(0, i) as SellerResource;
	const action = permission.slice(i + 1);
	if (!(resource in SELLER_PERMISSION_MATRIX)) return null;
	if (!(SELLER_PERMISSION_MATRIX[resource] as readonly string[]).includes(action)) return null;
	return { resource, action };
}