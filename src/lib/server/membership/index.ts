import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { isMembershipEntitled, parseMembershipStatus } from '#lib/domain/membership.ts';

export type MembershipPlanWithPrices = typeof s.membershipPlan.$inferSelect & {
	prices: (typeof s.membershipPlanPrice.$inferSelect)[];
};

export async function listActivePlans(): Promise<MembershipPlanWithPrices[]> {
	const plans = await db
		.select()
		.from(s.membershipPlan)
		.where(eq(s.membershipPlan.isActive, true))
		.orderBy(asc(s.membershipPlan.sortOrder));

	if (plans.length === 0) return [];

	const planIds = plans.map((p) => p.id);
	const prices = await db
		.select()
		.from(s.membershipPlanPrice)
		.where(
			and(
				inArray(s.membershipPlanPrice.planId, planIds),
				eq(s.membershipPlanPrice.isActive, true)
			)
		);

	return plans.map((plan) => ({
		...plan,
		prices: prices.filter((price) => price.planId === plan.id)
	}));
}

export async function getActiveSubscriptionForUser(userId: string) {
	const rows = await db
		.select({
			subscription: s.membershipSubscription,
			plan: s.membershipPlan
		})
		.from(s.membershipSubscription)
		.innerJoin(s.membershipPlan, eq(s.membershipSubscription.planId, s.membershipPlan.id))
		.where(eq(s.membershipSubscription.userId, userId))
		.orderBy(desc(s.membershipSubscription.updatedAt))
		.limit(20);

	const now = new Date();
	for (const row of rows) {
		const status = parseMembershipStatus(row.subscription.status);
		if (
			isMembershipEntitled(status, row.subscription.currentPeriodEnd, now) &&
			row.plan.isActive
		) {
			return { subscription: row.subscription, plan: row.plan };
		}
	}
	return null;
}

export async function listAllPlansForAdmin() {
	const plans = await db.select().from(s.membershipPlan).orderBy(asc(s.membershipPlan.sortOrder));
	if (plans.length === 0) return [];

	const planIds = plans.map((p) => p.id);
	const prices = await db
		.select()
		.from(s.membershipPlanPrice)
		.where(inArray(s.membershipPlanPrice.planId, planIds));

	return plans.map((plan) => ({
		...plan,
		prices: prices.filter((price) => price.planId === plan.id)
	}));
}

export async function getPlanById(planId: number) {
	const [plan] = await db
		.select()
		.from(s.membershipPlan)
		.where(eq(s.membershipPlan.id, planId))
		.limit(1);
	if (!plan) return null;

	const prices = await db
		.select()
		.from(s.membershipPlanPrice)
		.where(eq(s.membershipPlanPrice.planId, planId));

	return { ...plan, prices };
}

export type SaveMembershipPlanInput = {
	slug: string;
	name: string;
	tagline?: string | null;
	benefits?: string[];
	percentOffBps: number;
	freeShipping?: boolean;
	maxDiscountCents?: number | null;
	sortOrder?: number;
	highlight?: boolean;
	isActive?: boolean;
};

export async function createMembershipPlan(input: SaveMembershipPlanInput) {
	const [created] = await db
		.insert(s.membershipPlan)
		.values({
			slug: input.slug,
			name: input.name,
			tagline: input.tagline ?? null,
			benefits: input.benefits ?? [],
			percentOffBps: input.percentOffBps,
			freeShipping: input.freeShipping ?? false,
			maxDiscountCents: input.maxDiscountCents ?? null,
			sortOrder: input.sortOrder ?? 0,
			highlight: input.highlight ?? false,
			isActive: input.isActive ?? true
		})
		.returning();
	return created;
}

export async function updateMembershipPlan(planId: number, patch: Partial<SaveMembershipPlanInput>) {
	const [updated] = await db
		.update(s.membershipPlan)
		.set({
			...(patch.slug !== undefined ? { slug: patch.slug } : {}),
			...(patch.name !== undefined ? { name: patch.name } : {}),
			...(patch.tagline !== undefined ? { tagline: patch.tagline ?? null } : {}),
			...(patch.benefits !== undefined ? { benefits: patch.benefits } : {}),
			...(patch.percentOffBps !== undefined ? { percentOffBps: patch.percentOffBps } : {}),
			...(patch.freeShipping !== undefined ? { freeShipping: patch.freeShipping } : {}),
			...(patch.maxDiscountCents !== undefined ? { maxDiscountCents: patch.maxDiscountCents } : {}),
			...(patch.sortOrder !== undefined ? { sortOrder: patch.sortOrder } : {}),
			...(patch.highlight !== undefined ? { highlight: patch.highlight } : {}),
			...(patch.isActive !== undefined ? { isActive: patch.isActive } : {})
		})
		.where(eq(s.membershipPlan.id, planId))
		.returning();
	return updated ?? null;
}

export type UpsertMembershipPlanPriceInput = {
	planId: number;
	interval: 'month' | 'year';
	amountCents: number;
	currency?: string;
	stripePriceId?: string | null;
	isActive?: boolean;
};

export async function upsertMembershipPlanPrice(input: UpsertMembershipPlanPriceInput) {
	const [existing] = await db
		.select()
		.from(s.membershipPlanPrice)
		.where(
			and(
				eq(s.membershipPlanPrice.planId, input.planId),
				eq(s.membershipPlanPrice.interval, input.interval)
			)
		)
		.limit(1);

	if (existing) {
		const [updated] = await db
			.update(s.membershipPlanPrice)
			.set({
				amountCents: input.amountCents,
				currency: input.currency ?? existing.currency,
				stripePriceId:
					input.stripePriceId !== undefined ? input.stripePriceId : existing.stripePriceId,
				isActive: input.isActive ?? existing.isActive
			})
			.where(eq(s.membershipPlanPrice.id, existing.id))
			.returning();
		return updated;
	}

	const [created] = await db
		.insert(s.membershipPlanPrice)
		.values({
			planId: input.planId,
			interval: input.interval,
			amountCents: input.amountCents,
			currency: input.currency ?? 'USD',
			stripePriceId: input.stripePriceId ?? null,
			isActive: input.isActive ?? true
		})
		.returning();
	return created;
}

export async function listSubscriptionsForAdmin(limit = 200) {
	return db
		.select({
			subscription: s.membershipSubscription,
			plan: s.membershipPlan,
			userEmail: s.user.email
		})
		.from(s.membershipSubscription)
		.innerJoin(s.membershipPlan, eq(s.membershipSubscription.planId, s.membershipPlan.id))
		.innerJoin(s.user, eq(s.membershipSubscription.userId, s.user.id))
		.orderBy(desc(s.membershipSubscription.updatedAt))
		.limit(limit);
}

export type ManualGrantSubscriptionInput = {
	userId: string;
	planId: number;
	priceId: number;
	periodStart: Date;
	periodEnd: Date;
};

/** Admin/manual enrollment stub — Stripe flow fills provider + external ids in MEM-4. */
export async function grantManualSubscription(input: ManualGrantSubscriptionInput) {
	const [created] = await db
		.insert(s.membershipSubscription)
		.values({
			userId: input.userId,
			planId: input.planId,
			priceId: input.priceId,
			status: 'active',
			provider: 'manual',
			currentPeriodStart: input.periodStart,
			currentPeriodEnd: input.periodEnd,
			cancelAtPeriodEnd: false
		})
		.returning();
	return created;
}

export const listActiveMembershipPlans = listActivePlans;
export const listAllMembershipPlans = listAllPlansForAdmin;

export async function listPricesForPlan(planId: number) {
	return db
		.select()
		.from(s.membershipPlanPrice)
		.where(eq(s.membershipPlanPrice.planId, planId));
}

export async function getMembershipPriceById(priceId: number) {
	const [price] = await db
		.select()
		.from(s.membershipPlanPrice)
		.where(eq(s.membershipPlanPrice.id, priceId));
	if (!price) return null;
	const plan = await getPlanById(price.planId);
	if (!plan) return null;
	return { price, plan };
}

export async function getLatestSubscriptionForUser(userId: string) {
	const [row] = await db
		.select()
		.from(s.membershipSubscription)
		.where(eq(s.membershipSubscription.userId, userId))
		.orderBy(desc(s.membershipSubscription.id))
		.limit(1);
	return row ?? null;
}

export async function getActiveMembershipBenefitForUser(userId: string | undefined) {
	if (!userId) return null;
	const active = await getActiveSubscriptionForUser(userId);
	if (!active) return null;
	return {
		planName: active.plan.name,
		percentOffBps: active.plan.percentOffBps,
		maxDiscountCents: active.plan.maxDiscountCents,
		freeShipping: active.plan.freeShipping,
		subscription: active.subscription
	};
}

function addInterval(start: Date, interval: 'month' | 'year') {
	const end = new Date(start);
	if (interval === 'year') end.setFullYear(end.getFullYear() + 1);
	else end.setMonth(end.getMonth() + 1);
	return end;
}

export async function activateManualSubscription(input: {
	userId: string;
	planId: number;
	priceId: number;
}) {
	const row = await getMembershipPriceById(input.priceId);
	if (!row || row.plan.id !== input.planId) throw new Error('Invalid price');
	const start = new Date();
	return grantManualSubscription({
		userId: input.userId,
		planId: input.planId,
		priceId: input.priceId,
		periodStart: start,
		periodEnd: addInterval(start, row.price.interval)
	});
}

export async function setCancelAtPeriodEnd(subscriptionId: number, userId: string, cancel: boolean) {
	const [sub] = await db
		.select()
		.from(s.membershipSubscription)
		.where(
			and(
				eq(s.membershipSubscription.id, subscriptionId),
				eq(s.membershipSubscription.userId, userId)
			)
		);
	if (!sub) throw new Error('Subscription not found');
	await db
		.update(s.membershipSubscription)
		.set({ cancelAtPeriodEnd: cancel, updatedAt: new Date() })
		.where(eq(s.membershipSubscription.id, subscriptionId));
}

export async function saveMembershipPlan(input: {
	id?: number;
	slug: string;
	name: string;
	tagline: string | null;
	percentOffBps: number;
	freeShipping: boolean;
	maxDiscountCents: number | null;
	sortOrder: number;
	isActive: boolean;
	highlight: boolean;
	benefits: string[];
}) {
	if (input.id) {
		await updateMembershipPlan(input.id, {
			name: input.name,
			tagline: input.tagline,
			percentOffBps: input.percentOffBps,
			freeShipping: input.freeShipping,
			maxDiscountCents: input.maxDiscountCents,
			sortOrder: input.sortOrder,
			isActive: input.isActive,
			highlight: input.highlight,
			benefits: input.benefits
		});
		return input.id;
	}
	const created = await createMembershipPlan({
		slug: input.slug,
		name: input.name,
		tagline: input.tagline,
		percentOffBps: input.percentOffBps,
		freeShipping: input.freeShipping,
		maxDiscountCents: input.maxDiscountCents,
		sortOrder: input.sortOrder,
		isActive: input.isActive,
		highlight: input.highlight,
		benefits: input.benefits
	});
	return created.id;
}

export async function saveMembershipPlanPrice(input: {
	id?: number;
	planId: number;
	interval: 'month' | 'year';
	amountCents: number;
	currency: string;
	isActive: boolean;
}) {
	if (input.id) {
		await db
			.update(s.membershipPlanPrice)
			.set({
				amountCents: input.amountCents,
				currency: input.currency,
				isActive: input.isActive
			})
			.where(eq(s.membershipPlanPrice.id, input.id));
		return input.id;
	}
	const row = await upsertMembershipPlanPrice(input);
	return row.id;
}

export async function recordMembershipEvent(
	externalEventId: string,
	kind: string,
	payload: Record<string, unknown>,
	subscriptionId?: number
) {
	const [existing] = await db
		.select()
		.from(s.membershipEvent)
		.where(eq(s.membershipEvent.externalEventId, externalEventId));
	if (existing) return { duplicate: true as const, event: existing };
	const [event] = await db
		.insert(s.membershipEvent)
		.values({
			externalEventId,
			kind,
			payload,
			subscriptionId: subscriptionId ?? null
		})
		.returning();
	return { duplicate: false as const, event };
}