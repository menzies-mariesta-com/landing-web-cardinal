import {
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
import { productVariant } from './catalog';
import { organization } from './marketplace.ts';
import { COUPON_TYPES, ORDER_STATUSES, PAYMENT_STATUSES } from '#lib/domain/enums.ts';
import { DISPUTE_STATUSES, SELLER_FULFILLMENT_STATUSES } from '#lib/domain/marketplace.ts';

export const orderStatusEnum = pgEnum('order_status', ORDER_STATUSES);
export const paymentStatusEnum = pgEnum('payment_status', PAYMENT_STATUSES);
export const couponTypeEnum = pgEnum('coupon_type', COUPON_TYPES);

export type AddressSnapshot = {
	label?: string;
	line1: string;
	line2?: string;
	city: string;
	state?: string;
	postal: string;
	country: string;
	phone?: string;
};

export const cart = pgTable(
	'cart',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
		guestToken: text('guest_token'),
		couponCode: text('coupon_code'),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('cart_user_idx').on(t.userId),
		uniqueIndex('cart_guest_idx').on(t.guestToken),
		index('cart_updated_idx').on(t.updatedAt)
	]
);

export const cartLine = pgTable(
	'cart_line',
	{
		id: serial('id').primaryKey(),
		cartId: integer('cart_id')
			.notNull()
			.references(() => cart.id, { onDelete: 'cascade' }),
		variantId: integer('variant_id')
			.notNull()
			.references(() => productVariant.id, { onDelete: 'cascade' }),
		qty: integer('qty').notNull()
	},
	(t) => [uniqueIndex('cart_line_unique').on(t.cartId, t.variantId), index('cart_line_cart_idx').on(t.cartId)]
);

export const address = pgTable(
	'address',
	{
		id: serial('id').primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		label: text('label'),
		line1: text('line1').notNull(),
		line2: text('line2'),
		city: text('city').notNull(),
		state: text('state'),
		postal: text('postal').notNull(),
		country: text('country').default('MM').notNull(),
		phone: text('phone'),
		isDefault: integer('is_default').default(0).notNull()
	},
	(t) => [index('address_user_idx').on(t.userId)]
);

export const shippingMethod = pgTable(
	'shipping_method',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		description: text('description'),
		rules: jsonb('rules')
			.$type<{
				type: 'flat' | 'free_threshold' | 'weight';
				amountCents?: number;
				freeOverCents?: number;
				perKgCents?: number;
			}>()
			.notNull(),
		isActive: integer('is_active').default(1).notNull(),
		sortOrder: integer('sort_order').default(0).notNull()
	},
	(t) => [index('shipping_method_active_sort_idx').on(t.isActive, t.sortOrder)]
);

export const coupon = pgTable(
	'coupon',
	{
		id: serial('id').primaryKey(),
		code: text('code').notNull().unique(),
		type: couponTypeEnum('type').notNull(),
		value: integer('value').notNull(),
		minSubtotalCents: integer('min_subtotal_cents').default(0).notNull(),
		usageLimit: integer('usage_limit'),
		usedCount: integer('used_count').default(0).notNull(),
		startsAt: timestamp('starts_at'),
		endsAt: timestamp('ends_at'),
		isActive: integer('is_active').default(1).notNull()
	},
	(t) => [index('coupon_active_idx').on(t.isActive)]
);

export const order = pgTable(
	'order',
	{
		id: serial('id').primaryKey(),
		orderNumber: text('order_number').notNull().unique(),
		userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
		guestEmail: text('guest_email'),
		status: orderStatusEnum('status').default('placed').notNull(),
		paymentStatus: paymentStatusEnum('payment_status').default('unpaid').notNull(),
		subtotalCents: integer('subtotal_cents').notNull(),
		discountCents: integer('discount_cents').default(0).notNull(),
		shippingCents: integer('shipping_cents').default(0).notNull(),
		taxCents: integer('tax_cents').default(0).notNull(),
		totalCents: integer('total_cents').notNull(),
		codFeeCents: integer('cod_fee_cents').default(0).notNull(),
		placementIdempotencyKey: text('placement_idempotency_key'),
		currency: text('currency').default('MMK').notNull(),
		giftMessage: text('gift_message'),
		shippingAddress: jsonb('shipping_address').$type<AddressSnapshot>().notNull(),
		couponId: integer('coupon_id').references(() => coupon.id, { onDelete: 'set null' }),
		paymentMethod: text('payment_method').notNull(),
		placedAt: timestamp('placed_at').defaultNow().notNull()
	},
	(t) => [
		index('order_user_idx').on(t.userId),
		index('order_status_idx').on(t.status),
		index('order_placed_idx').on(t.placedAt),
		uniqueIndex('order_placement_idempotency_idx').on(t.placementIdempotencyKey)
	]
);

export const checkoutAbandonment = pgTable(
	'checkout_abandonment',
	{
		id: serial('id').primaryKey(),
		cartId: integer('cart_id')
			.notNull()
			.references(() => cart.id, { onDelete: 'cascade' }),
		guestEmail: text('guest_email'),
		lastSeenAt: timestamp('last_seen_at').defaultNow().notNull(),
		remindAfter: timestamp('remind_after').notNull(),
		remindedAt: timestamp('reminded_at')
	},
	(t) => [uniqueIndex('checkout_abandonment_cart_idx').on(t.cartId)]
);

export const orderLine = pgTable(
	'order_line',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		variantId: integer('variant_id')
			.notNull()
			.references(() => productVariant.id, { onDelete: 'restrict' }),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'restrict' }),
		titleSnapshot: text('title_snapshot').notNull(),
		skuSnapshot: text('sku_snapshot').notNull(),
		unitPriceCents: integer('unit_price_cents').notNull(),
		qty: integer('qty').notNull(),
		shippedQty: integer('shipped_qty').default(0).notNull()
	},
	(t) => [index('order_line_order_idx').on(t.orderId)]
);

export const orderEvent = pgTable(
	'order_event',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		type: text('type').notNull(),
		actorUserId: text('actor_user_id'),
		payload: jsonb('payload').$type<Record<string, unknown>>(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('order_event_order_idx').on(t.orderId)]
);

export const shipment = pgTable(
	'shipment',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		label: text('label'),
		carrier: text('carrier'),
		trackingNumber: text('tracking_number'),
		shippedAt: timestamp('shipped_at')
	},
	(t) => [index('shipment_order_idx').on(t.orderId)]
);

export const shipmentLine = pgTable(
	'shipment_line',
	{
		id: serial('id').primaryKey(),
		shipmentId: integer('shipment_id')
			.notNull()
			.references(() => shipment.id, { onDelete: 'cascade' }),
		orderLineId: integer('order_line_id')
			.notNull()
			.references(() => orderLine.id, { onDelete: 'cascade' }),
		qty: integer('qty').notNull()
	},
	(t) => [index('shipment_line_shipment_idx').on(t.shipmentId)]
);

export const inventoryLedger = pgTable(
	'inventory_ledger',
	{
		id: serial('id').primaryKey(),
		variantId: integer('variant_id')
			.notNull()
			.references(() => productVariant.id, { onDelete: 'cascade' }),
		delta: integer('delta').notNull(),
		reason: text('reason').notNull(),
		refType: text('ref_type'),
		refId: text('ref_id'),
		actorUserId: text('actor_user_id'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('inventory_ledger_variant_idx').on(t.variantId),
		index('inventory_ledger_created_idx').on(t.createdAt)
	]
);

export const sellerFulfillmentStatusEnum = pgEnum('seller_fulfillment_status', SELLER_FULFILLMENT_STATUSES);
export const disputeStatusEnum = pgEnum('dispute_status', DISPUTE_STATUSES);

export const sellerFulfillment = pgTable(
	'seller_fulfillment',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'restrict' }),
		status: sellerFulfillmentStatusEnum('status').default('placed').notNull(),
		subtotalCents: integer('subtotal_cents').notNull(),
		shippingCents: integer('shipping_cents').default(0).notNull(),
		commissionCents: integer('commission_cents').default(0).notNull(),
		payoutCents: integer('payout_cents').default(0).notNull(),
		currency: text('currency').default('MMK').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('seller_fulfillment_order_idx').on(t.orderId),
		index('seller_fulfillment_org_idx').on(t.organizationId)
	]
);

export const payoutLedgerEntry = pgTable(
	'payout_ledger_entry',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		sellerFulfillmentId: integer('seller_fulfillment_id').references(() => sellerFulfillment.id, {
			onDelete: 'set null'
		}),
		amountCents: integer('amount_cents').notNull(),
		currency: text('currency').default('MMK').notNull(),
		note: text('note'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('payout_ledger_org_idx').on(t.organizationId)]
);

export const organizationDispute = pgTable(
	'organization_dispute',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		orderLineId: integer('order_line_id').references(() => orderLine.id, { onDelete: 'set null' }),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'cascade' }),
		openedByUserId: text('opened_by_user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		status: disputeStatusEnum('status').default('open').notNull(),
		subject: text('subject').notNull(),
		body: text('body').notNull(),
		sellerReply: text('seller_reply'),
		resolvedAt: timestamp('resolved_at'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('organization_dispute_order_idx').on(t.orderId),
		index('organization_dispute_org_idx').on(t.organizationId)
	]
);

export const paymentIntent = pgTable(
	'payment_intent',
	{
		id: serial('id').primaryKey(),
		orderId: integer('order_id')
			.notNull()
			.references(() => order.id, { onDelete: 'cascade' }),
		provider: text('provider').notNull(),
		externalId: text('external_id'),
		status: text('status').default('pending').notNull(),
		amountCents: integer('amount_cents').notNull(),
		metadata: jsonb('metadata').$type<Record<string, unknown>>(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		index('payment_intent_order_idx').on(t.orderId),
		index('payment_intent_external_idx').on(t.provider, t.externalId)
	]
);
