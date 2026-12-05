import { error, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import type { SellerPermission } from '#lib/domain/seller-permissions.ts';
import { intersectSellerPermissions, partnershipSubscriptionBlockedReason } from '#lib/domain/seller-plan.ts';
import {
	getPrimarySellerContext,
	sellerPermissionsForMember
} from '#lib/server/organization/index.ts';
import { requireUser } from '#lib/server/guards.ts';
import {
	planEntitlementsFromRow as entitlementsFromPlanRow,
	resolveSellerPlanBillingForOrg
} from '#lib/server/partnership/subscription.ts';

const SELLER_PLAN_BILLING_PREFIX = '/seller/plan';

export async function loadSellerPanelContext(event: RequestEvent) {
	requireUser(event);
	const shopSlug = event.url.searchParams.get('shop')?.trim() || null;
	const ctx = await getPrimarySellerContext(event.locals.user!.id, shopSlug);
	if (!ctx) {
		throw redirect(302, `/account/partnership?redirect=${encodeURIComponent(event.url.pathname)}`);
	}
	if (ctx.organization.status === 'suspended') {
		throw error(403, 'This seller account is suspended');
	}
	const rolePermissions = sellerPermissionsForMember(
		ctx.member.role as 'owner' | 'staff',
		ctx.member.permissions
	);
	const subRow = await resolveSellerPlanBillingForOrg(ctx.organization.id);
	const planEntitlements = subRow
		? entitlementsFromPlanRow(subRow.plan)
		: { monthlyFeeCents: 0, dashboardPermissions: [] as SellerPermission[] };
	const billingBlock = partnershipSubscriptionBlockedReason({
		plan: planEntitlements,
		subscription: subRow?.subscription ?? null
	});
	const path = event.url.pathname;
	if (
		billingBlock &&
		ctx.member.role === 'owner' &&
		!path.startsWith(SELLER_PLAN_BILLING_PREFIX)
	) {
		throw redirect(302, `/seller/plan?reason=${billingBlock}`);
	}
	const planPerms: SellerPermission[] =
		billingBlock || !subRow ? [] : entitlementsFromPlanRow(subRow.plan).dashboardPermissions;
	const permissions = intersectSellerPermissions(rolePermissions, planPerms);
	event.locals.sellerOrganizationId = ctx.organization.id;
	event.locals.sellerPermissions = permissions;
	return { ctx, permissions, sellerPlan: subRow, billingBlock };
}

export async function requireSellerPermission(event: RequestEvent, permission: SellerPermission) {
	const perms =
		(event.locals.sellerPermissions as Set<SellerPermission> | undefined) ??
		(await loadSellerPanelContext(event)).permissions;
	if (!perms.has(permission)) throw error(403, 'Seller permission denied');
}