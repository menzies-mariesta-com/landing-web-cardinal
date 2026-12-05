import { loadSellerPanelContext } from '#lib/server/seller/guards.ts';
import { SELLER_NAV_PERMISSIONS, type SellerPermission } from '#lib/domain/seller-permissions.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
	const { ctx, permissions } = await loadSellerPanelContext(event);
	const allowedNav = Object.entries(SELLER_NAV_PERMISSIONS)
		.filter(([, perm]) => permissions.has(perm))
		.map(([href]) => href);
	return {
		organization: ctx.organization,
		memberRole: ctx.member.role,
		sellerPermissions: [...permissions] as SellerPermission[],
		allowedNav
	};
};