import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { asc, eq, inArray } from 'drizzle-orm';
import type { LineageTag } from '#lib/domain/enums.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';

export const HOME_FEATURED_COLLECTION_SLUG = 'home-featured';

export async function listFeaturedCollections() {
	return db.select().from(s.featuredCollection).orderBy(asc(s.featuredCollection.sortOrder));
}

export async function getFeaturedCollectionBySlug(slug: string) {
	const [row] = await db.select().from(s.featuredCollection).where(eq(s.featuredCollection.slug, slug));
	return row ?? null;
}

export async function ensureFeaturedCollection(input: {
	slug: string;
	title: string;
	lineageTag?: LineageTag | null;
}) {
	const existing = await getFeaturedCollectionBySlug(input.slug);
	if (existing) return existing;
	const [created] = await db
		.insert(s.featuredCollection)
		.values({
			slug: input.slug,
			title: input.title,
			lineageTag: input.lineageTag ?? null,
			sortOrder: 0
		})
		.returning();
	return created;
}

export async function updateFeaturedCollectionMeta(
	collectionId: number,
	patch: { title?: string; lineageTag?: LineageTag | null; sortOrder?: number }
) {
	await db.update(s.featuredCollection).set(patch).where(eq(s.featuredCollection.id, collectionId));
}

export async function listCollectionProductIds(collectionId: number) {
	const rows = await db
		.select({ productId: s.featuredCollectionProduct.productId, sortOrder: s.featuredCollectionProduct.sortOrder })
		.from(s.featuredCollectionProduct)
		.where(eq(s.featuredCollectionProduct.collectionId, collectionId))
		.orderBy(asc(s.featuredCollectionProduct.sortOrder));
	return rows;
}

export async function replaceFeaturedCollectionProducts(collectionId: number, productIds: number[]) {
	await db.delete(s.featuredCollectionProduct).where(eq(s.featuredCollectionProduct.collectionId, collectionId));
	if (productIds.length === 0) return;
	await db.insert(s.featuredCollectionProduct).values(
		productIds.map((productId, sortOrder) => ({ collectionId, productId, sortOrder }))
	);
}

export async function homeFeaturedProductCards(limit = 8) {
	const collection = await getFeaturedCollectionBySlug(HOME_FEATURED_COLLECTION_SLUG);
	if (!collection) return null;

	const links = await listCollectionProductIds(collection.id);
	if (links.length === 0) return null;

	const orderedIds = links.slice(0, limit).map((l) => l.productId);
	const products = await db.select().from(s.product).where(inArray(s.product.id, orderedIds));
	const active = products.filter((p) => p.status === 'active');
	if (active.length === 0) return null;

	const idOrder = new Map(orderedIds.map((id, i) => [id, i]));
	active.sort((a, b) => (idOrder.get(a.id) ?? 0) - (idOrder.get(b.id) ?? 0));

	const ids = active.map((p) => p.id);
	const variants = await db.select().from(s.productVariant).where(inArray(s.productVariant.productId, ids));
	const images = await db.select().from(s.productImage).where(inArray(s.productImage.productId, ids));

	return active.map((p) => productCardPayload(p, variants, images));
}