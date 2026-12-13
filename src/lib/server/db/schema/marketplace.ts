import {
	boolean,
	index,
	integer,
	jsonb,
	pgEnum,
	pgTable,
	real,
	serial,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';
import { user } from '../auth.schema';
import {
	ORGANIZATION_MEMBER_ROLES,
	ORGANIZATION_STATUSES,
	PARTNERSHIP_APPLICATION_STATUSES,
	PARTNERSHIP_PAGE_BLOCK_KINDS
} from '#lib/domain/marketplace.ts';
import type { SellerPermission } from '#lib/domain/seller-permissions.ts';
import { membershipProviderEnum, membershipStatusEnum } from './membership.ts';

export const organizationStatusEnum = pgEnum('organization_status', ORGANIZATION_STATUSES);
export const organizationMemberRoleEnum = pgEnum('organization_member_role', ORGANIZATION_MEMBER_ROLES);
export const partnershipApplicationStatusEnum = pgEnum(
	'partnership_application_status',
	PARTNERSHIP_APPLICATION_STATUSES
);
export const partnershipPageBlockKindEnum = pgEnum('partnership_page_block_kind', PARTNERSHIP_PAGE_BLOCK_KINDS);
export const organization = pgTable(
	'organization',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull(),
		displayName: text('display_name').notNull(),
		description: text('description'),
		logoKey: text('logo_key'),
		status: organizationStatusEnum('status').default('pending_setup').notNull(),
		isPlatform: boolean('is_platform').default(false).notNull(),
		avgRating: real('avg_rating').default(0).notNull(),
		reviewCount: integer('review_count').default(0).notNull(),
		commissionBps: integer('commission_bps').default(0).notNull(),
		returnPolicy: text('return_policy'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('organization_slug_idx').on(t.slug),
		index('organization_status_idx').on(t.status),
		index('organization_platform_idx').on(t.isPlatform)
	]
);

export const organizationMember = pgTable(
	'organization_member',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		role: organizationMemberRoleEnum('role').notNull(),
		permissions: jsonb('permissions').$type<string[]>().default([]).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('organization_member_uq').on(t.organizationId, t.userId),
		index('organization_member_user_idx').on(t.userId)
	]
);

export const partnershipPlan = pgTable(
	'partnership_plan',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull(),
		name: text('name').notNull(),
		tagline: text('tagline'),
		monthlyFeeCents: integer('monthly_fee_cents').default(0).notNull(),
		commissionBps: integer('commission_bps').default(800).notNull(),
		features: jsonb('features').$type<string[]>().default([]).notNull(),
		dashboardPermissions: jsonb('dashboard_permissions')
			.$type<SellerPermission[]>()
			.default([])
			.notNull(),
		sortOrder: integer('sort_order').default(0).notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('partnership_plan_slug_idx').on(t.slug)]
);

export const partnershipSubscription = pgTable(
	'partnership_subscription',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		planId: integer('plan_id')
			.notNull()
			.references(() => partnershipPlan.id, { onDelete: 'restrict' }),
		status: membershipStatusEnum('status').default('active').notNull(),
		provider: membershipProviderEnum('provider').default('manual').notNull(),
		currentPeriodStart: timestamp('current_period_start').notNull(),
		currentPeriodEnd: timestamp('current_period_end').notNull(),
		stripeCustomerId: text('stripe_customer_id'),
		stripeSubscriptionId: text('stripe_subscription_id'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('partnership_subscription_org_idx').on(t.organizationId),
		uniqueIndex('partnership_subscription_stripe_sub_idx').on(t.stripeSubscriptionId)
	]
);

export const partnershipPageBlock = pgTable(
	'partnership_page_block',
	{
		id: serial('id').primaryKey(),
		kind: partnershipPageBlockKindEnum('kind').notNull(),
		title: text('title'),
		body: text('body'),
		payload: jsonb('payload').$type<Record<string, unknown>>().default({}).notNull(),
		sortOrder: integer('sort_order').default(0).notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [index('partnership_page_block_sort_idx').on(t.sortOrder)]
);

export const partnershipApplication = pgTable(
	'partnership_application',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		planId: integer('plan_id').references(() => partnershipPlan.id, { onDelete: 'set null' }),
		status: partnershipApplicationStatusEnum('status').default('draft').notNull(),
		businessName: text('business_name'),
		contactPhone: text('contact_phone'),
		intendedCategories: text('intended_categories'),
		payoutNotes: text('payout_notes'),
		applicantNotes: text('applicant_notes'),
		reviewerUserId: text('reviewer_user_id').references(() => user.id, { onDelete: 'set null' }),
		reviewNotes: text('review_notes'),
		organizationId: integer('organization_id').references(() => organization.id, { onDelete: 'set null' }),
		submittedAt: timestamp('submitted_at'),
		reviewedAt: timestamp('reviewed_at'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		index('partnership_application_user_idx').on(t.userId),
		index('partnership_application_status_idx').on(t.status)
	]
);

export const sellerApiKey = pgTable(
	'seller_api_key',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		keyPrefix: text('key_prefix').notNull(),
		keyHash: text('key_hash').notNull(),
		scopes: jsonb('scopes').$type<string[]>().default(['read:orders']).notNull(),
		createdByUserId: text('created_by_user_id').references(() => user.id, { onDelete: 'set null' }),
		lastUsedAt: timestamp('last_used_at'),
		revokedAt: timestamp('revoked_at'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('seller_api_key_org_idx').on(t.organizationId),
		index('seller_api_key_prefix_idx').on(t.keyPrefix)
	]
);

export const stripeWebhookEvent = pgTable(
	'stripe_webhook_event',
	{
		id: serial('id').primaryKey(),
		externalEventId: text('external_event_id').notNull(),
		kind: text('kind').notNull(),
		organizationId: integer('organization_id').references(() => organization.id, { onDelete: 'set null' }),
		payloadHash: text('payload_hash'),
		processedAt: timestamp('processed_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('stripe_webhook_event_external_idx').on(t.externalEventId)]
);

export const organizationInvite = pgTable(
	'organization_invite',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		email: text('email').notNull(),
		token: text('token').notNull(),
		permissions: jsonb('permissions').$type<string[]>().default([]).notNull(),
		invitedByUserId: text('invited_by_user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		expiresAt: timestamp('expires_at').notNull(),
		acceptedAt: timestamp('accepted_at'),
		revokedAt: timestamp('revoked_at'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('organization_invite_token_idx').on(t.token),
		index('organization_invite_email_idx').on(t.email)
	]
);