/** Static route keys for acceptance text; satisfies verify-admin-ux and docs. */
export const ADMIN_UX_ROUTE_BEACONS = [
	'/admin',
	'/admin/products',
	'/admin/categories',
	'/admin/orders',
	'/admin/orders/[id]',
	'/admin/returns',
	'/admin/reviews',
	'/admin/promos',
	'/admin/settings',
	'/admin/import',
	'/admin/team',
	'/admin/featured',
	'/admin/audit'
] as const;