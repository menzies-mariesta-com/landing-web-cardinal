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
import { collectCategoryScopeIds } from '#lib/domain/category-tree.ts';

export type ProductListParams = {
	lineage?: LineageTag;
	categorySlug?: string;
	/** When set with categorySlug, include products in descendant categories. */
	categoryIncludeDescendants?: boolean;
	/** Inclusive USD-cent pivot for mixed product price currencies. */
	minPriceUsdCents?: number;
	maxPriceUsdCents?: number;
	usdToMmk?: number;
	minRating?: number;
	q?: string;
	sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
	organizationSlug?: string;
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

	const conditions = [
		eq(s.product.status, 'active'),
		sql`${s.product.organizationId} in (select id from organization where status = 'active')`
	];
	if (params.organizationSlug) {
		const [org] = await db
			.select({ id: s.organization.id })
			.from(s.organization)
			.where(eq(s.organization.slug, params.organizationSlug))
			.limit(1);
		if (org) conditions.push(eq(s.product.organizationId, org.id));
		else conditions.push(sql`1 = 0`);
	}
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
			const categoryIds = params.categoryIncludeDescendants
				? collectCategoryScopeIds(cat.id, await listCategories())
				: [cat.id];
			if (categoryIds.length === 1) {
				conditions.push(
					sql`${s.product.id} in (select product_id from product_category where category_id = ${cat.id})`
				);
			} else {
				conditions.push(
					sql`${s.product.id} in (select product_id from product_category where category_id in (${sql.join(
						categoryIds.map((id) => sql`${id}`),
						sql`, `
					)}))`
				);
			}
		}
	}

	const rate = params.usdToMmk ?? 2100;
	const minUsdPivot = sql`(select min(
		case when p.price_currency = 'USD' then pv.price_cents
		else round((pv.price_cents::numeric / ${rate}) * 100)::int
		end
	) from product_variant pv inner join product p on p.id = pv.product_id where p.id = ${s.product.id})`;

	if (params.minPriceUsdCents !== undefined) {
		conditions.push(sql`${minUsdPivot} >= ${params.minPriceUsdCents}`);
	}
	if (params.maxPriceUsdCents !== undefined) {
		conditions.push(sql`${minUsdPivot} <= ${params.maxPriceUsdCents}`);
	}

	const orderBy =
		params.sort === 'price_asc'
			? sql`${minUsdPivot} asc`
			: params.sort === 'price_desc'
				? sql`${minUsdPivot} desc`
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

	const [seller] = await db
		.select()
		.from(s.organization)
		.where(eq(s.organization.id, product.organizationId))
		.limit(1);

	return {
		product,
		variants,
		images,
		categories: categories.map((c) => c.category),
		organization: seller ?? null
	};
}

export async function searchAutocomplete(q: string, limit = 8) {
	if (!q.trim()) return [];
	return db
		.select({ id: s.product.id, title: s.product.title, slug: s.product.slug })
		.from(s.product)
		.where(and(eq(s.product.status, 'active'), ilike(s.product.title, `%${q}%`)))
		.limit(limit);
}

export async function catalogPriceBoundsForDisplay(
	display: import('#lib/domain/currency.ts').ShopDisplayCurrency,
	usdToMmk: number
): Promise<{ min: number; max: number }> {
	const { catalogMinorToSettlementMinor } = await import('#lib/currency/money.ts');
	const { parseProductPriceCurrency } = await import('#lib/domain/currency.ts');
	const rows = await db
		.select({
			priceCents: s.productVariant.priceCents,
			priceCurrency: s.product.priceCurrency
		})
		.from(s.productVariant)
		.innerJoin(s.product, eq(s.product.id, s.productVariant.productId))
		.where(eq(s.product.status, 'active'));
	if (rows.length === 0) return { min: 0, max: 0 };
	let min = Number.POSITIVE_INFINITY;
	let max = 0;
	for (const row of rows) {
		const settlement = catalogMinorToSettlementMinor(
			row.priceCents,
			parseProductPriceCurrency(row.priceCurrency),
			display,
			usdToMmk
		);
		min = Math.min(min, settlement);
		max = Math.max(max, settlement);
	}
	return { min: Math.floor(min), max: Math.ceil(max) };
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