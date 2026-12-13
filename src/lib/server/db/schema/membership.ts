import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';
import { user } from '../auth.schema';
import {
	MEMBERSHIP_INTERVALS,
	MEMBERSHIP_PROVIDERS,
	MEMBERSHIP_STATUSES
} from '#lib/domain/membership.ts';

export const membershipIntervalEnum = pgEnum('membership_interval', MEMBERSHIP_INTERVALS);
export const membershipStatusEnum = pgEnum('membership_status', MEMBERSHIP_STATUSES);
export const membershipProviderEnum = pgEnum('membership_provider', MEMBERSHIP_PROVIDERS);

export const membershipPlan = pgTable(
	'membership_plan',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull(),
		name: text('name').notNull(),
		tagline: text('tagline'),
		benefits: jsonb('benefits').$type<string[]>().default([]).notNull(),
		percentOffBps: integer('percent_off_bps').default(500).notNull(),
		freeShipping: boolean('free_shipping').default(false).notNull(),
		maxDiscountCents: integer('max_discount_cents'),
		sortOrder: integer('sort_order').default(0).notNull(),
		highlight: boolean('highlight').default(false).notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('membership_plan_slug_idx').on(t.slug)]
);

export const membershipPlanPrice = pgTable(
	'membership_plan_price',
	{
		id: serial('id').primaryKey(),
		planId: integer('plan_id')
			.notNull()
			.references(() => membershipPlan.id, { onDelete: 'cascade' }),
		interval: membershipIntervalEnum('interval').notNull(),
		amountCents: integer('amount_cents').notNull(),
		currency: text('currency').default('USD').notNull(),
		stripePriceId: text('stripe_price_id'),
		isActive: boolean('is_active').default(true).notNull()
	},
	(t) => [uniqueIndex('membership_plan_price_uq').on(t.planId, t.interval)]
);

export const membershipSubscription = pgTable(
	'membership_subscription',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		planId: integer('plan_id')
			.notNull()
			.references(() => membershipPlan.id, { onDelete: 'restrict' }),
		priceId: integer('price_id')
			.notNull()
			.references(() => membershipPlanPrice.id, { onDelete: 'restrict' }),
		status: membershipStatusEnum('status').default('active').notNull(),
		provider: membershipProviderEnum('provider').default('manual').notNull(),
		currentPeriodStart: timestamp('current_period_start').notNull(),
		currentPeriodEnd: timestamp('current_period_end').notNull(),
		cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false).notNull(),
		stripeCustomerId: text('stripe_customer_id'),
		stripeSubscriptionId: text('stripe_subscription_id'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		index('membership_subscription_user_idx').on(t.userId),
		uniqueIndex('membership_subscription_stripe_sub_idx').on(t.stripeSubscriptionId)
	]
);

export const membershipEvent = pgTable(
	'membership_event',
	{
		id: serial('id').primaryKey(),
		externalEventId: text('external_event_id').notNull(),
		kind: text('kind').notNull(),
		payload: jsonb('payload').$type<Record<string, unknown>>().default({}).notNull(),
		subscriptionId: integer('subscription_id').references(() => membershipSubscription.id, {
			onDelete: 'set null'
		}),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('membership_event_external_idx').on(t.externalEventId)]
);