import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import {
	isPartnershipSubscriptionEntitled,
	parseDashboardPermissions,
	type PartnershipPlanEntitlements
} from '#lib/domain/seller-plan.ts';
import type { MembershipStatus } from '#lib/domain/membership.ts';

function addMonth(start: Date) {
	const end = new Date(start);
	end.setMonth(end.getMonth() + 1);
	return end;
}

export async function getApprovedApplicationPlanForOrg(organizationId: number) {
	const [row] = await db
		.select({ plan: s.partnershipPlan })
		.from(s.partnershipApplication)
		.innerJoin(s.partnershipPlan, eq(s.partnershipApplication.planId, s.partnershipPlan.id))
		.where(
			and(
				eq(s.partnershipApplication.organizationId, organizationId),
				eq(s.partnershipApplication.status, 'approved')
			)
		)
		.orderBy(desc(s.partnershipApplication.reviewedAt))
		.limit(1);
	return row?.plan ?? null;
}

/** Subscription + plan, lazily backfilling subscription rows for pre-migration approved shops. */
export async function resolveSellerPlanBillingForOrg(organizationId: number) {
	let subRow = await getPartnershipSubscriptionForOrg(organizationId);
	if (!subRow) {
		const plan = await getApprovedApplicationPlanForOrg(organizationId);
		if (plan) {
			await ensurePartnershipSubscriptionOnApproval({ organizationId, planId: plan.id });
			subRow = await getPartnershipSubscriptionForOrg(organizationId);
		}
	}
	return subRow;
}

export async function getPartnershipSubscriptionForOrg(organizationId: number) {
	const [row] = await db
		.select({
			subscription: s.partnershipSubscription,
			plan: s.partnershipPlan
		})
		.from(s.partnershipSubscription)
		.innerJoin(s.partnershipPlan, eq(s.partnershipSubscription.planId, s.partnershipPlan.id))
		.where(eq(s.partnershipSubscription.organizationId, organizationId))
		.limit(1);
	return row ?? null;
}

export async function getPartnershipPlanById(planId: number) {
	const [plan] = await db
		.select()
		.from(s.partnershipPlan)
		.where(eq(s.partnershipPlan.id, planId))
		.limit(1);
	return plan ?? null;
}

export function planEntitlementsFromRow(
	plan: typeof s.partnershipPlan.$inferSelect
): PartnershipPlanEntitlements {
	return {
		monthlyFeeCents: plan.monthlyFeeCents,
		dashboardPermissions: parseDashboardPermissions(plan.dashboardPermissions)
	};
}

export async function ensurePartnershipSubscriptionOnApproval(input: {
	organizationId: number;
	planId: number | null;
}) {
	if (!input.planId) return;
	const plan = await getPartnershipPlanById(input.planId);
	if (!plan) return;

	const existing = await getPartnershipSubscriptionForOrg(input.organizationId);
	if (existing) return;

	const now = new Date();
	const periodEnd = addMonth(now);
	const status: MembershipStatus = plan.monthlyFeeCents > 0 ? 'past_due' : 'active';

	await db.insert(s.partnershipSubscription).values({
		organizationId: input.organizationId,
		planId: plan.id,
		status,
		provider: 'manual',
		currentPeriodStart: now,
		currentPeriodEnd: periodEnd
	});
}

export async function activateManualPartnershipSubscription(organizationId: number) {
	const row = await getPartnershipSubscriptionForOrg(organizationId);
	if (!row) throw new Error('No seller plan subscription');
	const now = new Date();
	const [updated] = await db
		.update(s.partnershipSubscription)
		.set({
			status: 'active',
			provider: 'manual',
			currentPeriodStart: now,
			currentPeriodEnd: addMonth(now),
			updatedAt: now
		})
		.where(eq(s.partnershipSubscription.organizationId, organizationId))
		.returning();
	return updated;
}

export function subscriptionEntitled(
	subscription: typeof s.partnershipSubscription.$inferSelect | null | undefined
): boolean {
	if (!subscription) return false;
	return isPartnershipSubscriptionEntitled(
		subscription.status as MembershipStatus,
		subscription.currentPeriodEnd
	);
}