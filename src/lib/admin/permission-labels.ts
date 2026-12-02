import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

/** Human labels for permission-hint copy. */
export const ADMIN_PERMISSION_LABELS: Partial<Record<AdminPermission, string>> = {
	'products:create': 'products:create',
	'orders:confirm_payment': 'orders:confirm_payment',
	'settings:save': 'settings:save',
	'returns:approve': 'returns:approve',
	'reviews:approve': 'reviews:approve',
	'promos:create': 'promos:create',
	'import:run': 'import:run',
	'featured:save': 'featured:save',
	'team:invite': 'team:invite'
};