import { loadAdminPanelContext } from '#lib/server/admin/guards.ts';
import { ADMIN_NAV_PERMISSIONS } from '#lib/domain/admin-permissions.ts';
import type { LayoutServerLoad } from './$types';
import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

export const load: LayoutServerLoad = async (event) => {
	const permissions = await loadAdminPanelContext(event);
	const allowedNav = Object.entries(ADMIN_NAV_PERMISSIONS)
		.filter(([, perm]) => permissions.has(perm))
		.map(([href]) => href);

	return {
		role: event.locals.role,
		adminPermissions: [...permissions] as AdminPermission[],
		allowedNav
	};
};