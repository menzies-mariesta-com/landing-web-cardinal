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
	real,
	uniqueIndex,
	type AnyPgColumn
} from 'drizzle-orm/pg-core';
import { LINEAGE_TAGS, PRODUCT_STATUSES } from '#lib/domain/enums.ts';
import type { ProductHighlight, ProductSpecSection } from '#lib/domain/product-pdp.ts';
import { organization } from './marketplace.ts';

export const lineageTagEnum = pgEnum('lineage_tag', LINEAGE_TAGS);
export const productStatusEnum = pgEnum('product_status', PRODUCT_STATUSES);
export const productMediaTypeEnum = pgEnum('product_media_type', ['image', 'video']);

export const category = pgTable(
	'category',
	{
		id: serial('id').primaryKey(),
		parentId: integer('parent_id').references((): AnyPgColumn => category.id, { onDelete: 'set null' }),
		slug: text('slug').notNull(),
		name: text('name').notNull(),
		description: text('description'),
		sizeGuide: text('size_guide'),
		imageKey: text('image_key'),
		sortOrder: integer('sort_order').default(0).notNull(),
		path: text('path').notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('category_slug_idx').on(t.slug),
		index('category_parent_idx').on(t.parentId),
		index('category_active_idx').on(t.isActive)
	]
);

export const product = pgTable(
	'product',
	{
		id: serial('id').primaryKey(),
		organizationId: integer('organization_id')
			.notNull()
			.references(() => organization.id, { onDelete: 'restrict' }),
		slug: text('slug').notNull(),
		title: text('title').notNull(),
		description: text('description'),
		highlights: jsonb('highlights').$type<ProductHighlight[]>().default([]).notNull(),
		specSections: jsonb('spec_sections').$type<ProductSpecSection[]>().default([]).notNull(),
		boxContents: text('box_contents'),
		lineageTag: lineageTagEnum('lineage_tag').notNull(),
		/** Minor units in `price_currency` (USD cents or whole MMK kyats). */
		priceCurrency: text('price_currency').default('USD').notNull(),
		brand: text('brand'),
		status: productStatusEnum('status').default('draft').notNull(),
		avgRating: real('avg_rating').default(0).notNull(),
		reviewCount: integer('review_count').default(0).notNull(),
		profileImageKey: text('profile_image_key'),
		coverImageKey: text('cover_image_key'),
		searchDocument: text('search_document'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(t) => [
		uniqueIndex('product_slug_idx').on(t.slug),
		index('product_lineage_idx').on(t.lineageTag),
		index('product_status_idx').on(t.status),
		index('product_created_idx').on(t.createdAt),
		index('product_organization_idx').on(t.organizationId)
	]
);

export const productCategory = pgTable(
	'product_category',
	{
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		categoryId: integer('category_id')
			.notNull()
			.references(() => category.id, { onDelete: 'cascade' })
	},
	(t) => [
		uniqueIndex('product_category_pk').on(t.productId, t.categoryId),
		index('product_category_category_idx').on(t.categoryId)
	]
);

export const productVariant = pgTable(
	'product_variant',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		sku: text('sku').notNull(),
		priceCents: integer('price_cents').notNull(),
		compareAtCents: integer('compare_at_cents'),
		stockQty: integer('stock_qty').default(0).notNull(),
		reservedQty: integer('reserved_qty').default(0).notNull(),
		lowStockThreshold: integer('low_stock_threshold').default(5).notNull(),
		weightGrams: integer('weight_grams').default(0).notNull(),
		optionValues: jsonb('option_values').$type<Record<string, string>>().default({})
	},
	(t) => [uniqueIndex('variant_sku_idx').on(t.sku), index('variant_product_idx').on(t.productId)]
);

export const productImage = pgTable(
	'product_image',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		variantId: integer('variant_id').references(() => productVariant.id, { onDelete: 'set null' }),
		storageKey: text('storage_key').notNull(),
		mediaType: productMediaTypeEnum('media_type').default('image').notNull(),
		alt: text('alt'),
		sortOrder: integer('sort_order').default(0).notNull()
	},
	(t) => [index('product_image_product_idx').on(t.productId)]
);

export const featuredCollection = pgTable(
	'featured_collection',
	{
		id: serial('id').primaryKey(),
		slug: text('slug').notNull().unique(),
		title: text('title').notNull(),
		lineageTag: lineageTagEnum('lineage_tag'),
		sortOrder: integer('sort_order').default(0).notNull()
	},
	(t) => [index('featured_collection_sort_idx').on(t.sortOrder)]
);

export const featuredCollectionProduct = pgTable(
	'featured_collection_product',
	{
		collectionId: integer('collection_id')
			.notNull()
			.references(() => featuredCollection.id, { onDelete: 'cascade' }),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		sortOrder: integer('sort_order').default(0).notNull()
	},
	(t) => [uniqueIndex('fcp_pk').on(t.collectionId, t.productId)]
);

export const productPreviewToken = pgTable(
	'product_preview_token',
	{
		id: serial('id').primaryKey(),
		productId: integer('product_id')
			.notNull()
			.references(() => product.id, { onDelete: 'cascade' }),
		tokenHash: text('token_hash').notNull().unique(),
		createdByUserId: text('created_by_user_id'),
		expiresAt: timestamp('expires_at').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('product_preview_product_idx').on(t.productId)]
);