import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import {
	and,
	desc,
	eq,
	gte,
	ilike,
	inArray,
	lte,
	or,
	sql,
	asc
} from 'drizzle-orm';
import type { LineageTag } from '#lib/domain/enums.ts';

export type ProductListParams = {
	lineage?: LineageTag;
	categorySlug?: string;
	minPriceCents?: number;
	maxPriceCents?: number;
	minRating?: number;
	q?: string;
	sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
	page?: number;
	pageSize?: number;
};

export async function listCategories(activeOnly = true) {
	const rows = await db
		.select()
		.from(s.category)
		.where(activeOnly ? eq(s.category.isActive, true) : undefined)
		.orderBy(asc(s.category.sortOrder), asc(s.category.name));
	return rows;
}

export async function getCategoryBySlug(slug: string) {
	const [row] = await db.select().from(s.category).where(eq(s.category.slug, slug));
	return row;
}

export async function listProducts(params: ProductListParams) {
	const page = params.page ?? 1;
	const pageSize = params.pageSize ?? 24;
	const offset = (page - 1) * pageSize;

	const conditions = [eq(s.product.status, 'active')];
	if (params.lineage) conditions.push(eq(s.product.lineageTag, params.lineage));
	if (params.minRating) conditions.push(gte(s.product.avgRating, params.minRating));
	if (params.q) {
		const q = params.q.trim();
		if (q) {
			const { productFtsAvailable } = await import('#lib/server/catalog/search-fts.ts');
			if (await productFtsAvailable()) {
				conditions.push(
					sql`${s.product.id} in (
						select id from product
						where search_tsv @@ plainto_tsquery('english', ${q})
					)`
				);
			} else {
				const pattern = `%${q}%`;
				conditions.push(or(ilike(s.product.title, pattern), ilike(s.product.searchDocument, pattern))!);
			}
		}
	}

	let categoryId: number | undefined;
	if (params.categorySlug) {
		const cat = await getCategoryBySlug(params.categorySlug);
		if (cat) {
			categoryId = cat.id;
			conditions.push(
				sql`${s.product.id} in (select product_id from product_category where category_id = ${cat.id})`
			);
		}
	}

	const minP = params.minPriceCents;
	const maxP = params.maxPriceCents;
	if (minP !== undefined || maxP !== undefined) {
		const priceConds = [];
		if (minP !== undefined) priceConds.push(gte(s.productVariant.priceCents, minP));
		if (maxP !== undefined) priceConds.push(lte(s.productVariant.priceCents, maxP));
		conditions.push(
			sql`${s.product.id} in (select product_id from product_variant where ${and(...priceConds)})`
		);
	}

	const orderBy =
		params.sort === 'price_asc'
			? sql`(select min(price_cents) from product_variant pv where pv.product_id = ${s.product.id}) asc`
			: params.sort === 'price_desc'
				? sql`(select min(price_cents) from product_variant pv where pv.product_id = ${s.product.id}) desc`
				: params.sort === 'rating'
					? desc(s.product.avgRating)
					: desc(s.product.createdAt);

	const products = await db
		.select()
		.from(s.product)
		.where(and(...conditions))
		.orderBy(orderBy)
		.limit(pageSize)
		.offset(offset);

	const productIds = products.map((p) => p.id);
	if (productIds.length === 0) return { products: [], variants: [], images: [], total: 0, page, pageSize };

	const variants = await db
		.select()
		.from(s.productVariant)
		.where(inArray(s.productVariant.productId, productIds));

	const images = await db
		.select()
		.from(s.productImage)
		.where(inArray(s.productImage.productId, productIds))
		.orderBy(asc(s.productImage.sortOrder));

	const [{ count }] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(s.product)
		.where(and(...conditions));

	return { products, variants, images, total: count, page, pageSize, categoryId };
}

export async function getProductBySlug(slug: string) {
	const [product] = await db.select().from(s.product).where(eq(s.product.slug, slug));
	if (!product) return null;

	const variants = await db
		.select()
		.from(s.productVariant)
		.where(eq(s.productVariant.productId, product.id));

	const images = await db
		.select()
		.from(s.productImage)
		.where(eq(s.productImage.productId, product.id))
		.orderBy(asc(s.productImage.sortOrder));

	const categories = await db
		.select({ category: s.category })
		.from(s.productCategory)
		.innerJoin(s.category, eq(s.productCategory.categoryId, s.category.id))
		.where(eq(s.productCategory.productId, product.id));

	return { product, variants, images, categories: categories.map((c) => c.category) };
}

export async function searchAutocomplete(q: string, limit = 8) {
	if (!q.trim()) return [];
	return db
		.select({ id: s.product.id, title: s.product.title, slug: s.product.slug })
		.from(s.product)
		.where(and(eq(s.product.status, 'active'), ilike(s.product.title, `%${q}%`)))
		.limit(limit);
}

export async function catalogPriceBoundsCents(): Promise<{ min: number; max: number }> {
	const [row] = await db
		.select({
			min: sql<number>`coalesce(min(${s.productVariant.priceCents}), 0)`,
			max: sql<number>`coalesce(max(${s.productVariant.priceCents}), 0)`
		})
		.from(s.productVariant)
		.innerJoin(s.product, eq(s.product.id, s.productVariant.productId))
		.where(eq(s.product.status, 'active'));
	const min = Number(row?.min ?? 0);
	const max = Number(row?.max ?? 0);
	return { min, max: Math.max(min, max) };
}

export async function relatedProducts(productId: number, lineage: LineageTag, limit = 4) {
	const products = await db
		.select()
		.from(s.product)
		.where(
			and(
				eq(s.product.status, 'active'),
				eq(s.product.lineageTag, lineage),
				sql`${s.product.id} != ${productId}`
			)
		)
		.orderBy(desc(s.product.avgRating))
		.limit(limit);
	const ids = products.map((p) => p.id);
	if (ids.length === 0) return { products: [], variants: [], images: [] };
	const variants = await db.select().from(s.productVariant).where(inArray(s.productVariant.productId, ids));
	const images = await db.select().from(s.productImage).where(inArray(s.productImage.productId, ids));
	return { products, variants, images };
}