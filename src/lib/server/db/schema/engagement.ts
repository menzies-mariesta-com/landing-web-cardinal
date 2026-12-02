import { index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { user } from '../auth.schema';
import { product } from './catalog';
import { order, orderLine } from './commerce';
import { RETURN_STATUSES, REVIEW_STATUSES } from '#lib/domain/enums.ts';

export const reviewStatusEnum = pgEnum('review_status', REVIEW_STATUSES);
export const returnStatusEnum = pgEnum('return_status', RETURN_STATUSES);

export const review = pgTable(
	'review',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		orderLineId: integer('order_line_id').references(() => orderLine.id, { onDelete: 'set null' }),
		rating: integer('rating').notNull(),
		title: text('title'),
		body: text('body').notNull(),
		status: reviewStatusEnum('status').default('pending').notNull(),
		helpfulCount: integer('helpful_count').default(0).notNull(),
		adminReplyBody: text('admin_reply_body'),
		adminReplyAt: timestamp('admin_reply_at'),
		adminReplyUserId: text('admin_reply_user_id').references(() => user.id, { onDelete: 'set null' }),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('review_product_idx').on(t.productId),
		index('review_status_idx').on(t.status),
		index('review_user_idx').on(t.userId)
	]
);

export const reviewHelpfulVote = pgTable(
	'review_helpful_vote',
	{
		id: serial('id').primaryKey(),
		reviewId: integer('review_id')
			.notNull()
			.references(() => review.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('review_helpful_unique').on(t.reviewId, t.userId)]
);

export const reviewReport = pgTable(
	'review_report',
	{
		id: serial('id').primaryKey(),
		reviewId: integer('review_id')
			.notNull()
			.references(() => review.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		reason: text('reason').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [uniqueIndex('review_report_unique').on(t.reviewId, t.userId), index('review_report_review_idx').on(t.reviewId)]
);

export const reviewImage = pgTable('review_image', {
	id: serial('id').primaryKey(),
	reviewId: integer('review_id')
		.notNull()
		.references(() => review.id, { onDelete: 'cascade' }),
	storageKey: text('storage_key').notNull()
});

export const productQuestion = pgTable('product_question', {
	id: serial('id').primaryKey(),
	productId: integer('product_id')
		.notNull()
		.references(() => product.id, { onDelete: 'cascade' }),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	body: text('body').notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const productAnswer = pgTable('product_answer', {
	id: serial('id').primaryKey(),
	questionId: integer('question_id')
		.notNull()
		.references(() => productQuestion.id, { onDelete: 'cascade' }),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	body: text('body').notNull(),
	isOfficial: integer('is_official').default(0).notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const wishlist = pgTable(
	'wishlist',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' })
	},
	(t) => [index('wishlist_user_idx').on(t.userId)]
);

export const wishlistItem = pgTable(
	'wishlist_item',
	{
		id: serial('id').primaryKey(),
		wishlistId: integer('wishlist_id')
			.notNull()
			.references(() => wishlist.id, { onDelete: 'cascade' }),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('wishlist_item_product_idx').on(t.productId),
		uniqueIndex('wishlist_item_unique').on(t.wishlistId, t.productId)
	]
);

export const returnRequest = pgTable(
	'return_request',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		reason: text('reason').notNull(),
		status: returnStatusEnum('status').default('requested').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('return_request_order_idx').on(t.orderId),
		index('return_request_user_idx').on(t.userId),
		index('return_request_status_idx').on(t.status)
	]
);

export const userNotification = pgTable(
	'user_notification',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		kind: text('kind').notNull(),
		title: text('title').notNull(),
		body: text('body'),
		href: text('href'),
		dedupeKey: text('dedupe_key'),
		readAt: timestamp('read_at'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('user_notification_user_idx').on(t.userId, t.createdAt),
		uniqueIndex('user_notification_dedupe_idx').on(t.dedupeKey)
	]
);

export const setting = pgTable('setting', {
	key: text('key').primaryKey(),
	value: text('value').notNull()
});

export const analyticsEvent = pgTable(
	'analytics_event',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		path: text('path'),
		payload: jsonb('payload').$type<Record<string, unknown>>(),
		userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
		sessionId: text('session_id'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('analytics_event_name_idx').on(t.name), index('analytics_event_created_idx').on(t.createdAt)]
);