import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import type { LineageTag, ProductStatus } from '#lib/domain/enums.ts';
import { desc, eq } from 'drizzle-orm';
import { mediaKindFromMime } from '#lib/server/storage/products.ts';

export async function createProduct(input: {
	slug: string;
	title: string;
	description: string;
	lineageTag: LineageTag;
	status?: ProductStatus;
	categoryIds?: number[];
	sku: string;
	priceCents: number;
	stockQty: number;
}) {
	const [product] = await db
		.insert(s.product)
		.values({
			slug: input.slug,
			title: input.title,
			description: input.description,
			lineageTag: input.lineageTag,
			status: input.status ?? 'active',
			searchDocument: `${input.title} ${input.description} ${input.sku}`
		})
		.returning();

	await db.insert(s.productVariant).values({
		productId: product.id,
		sku: input.sku,
		priceCents: input.priceCents,
		stockQty: input.stockQty
	});

	if (input.categoryIds?.length) {
		await db.insert(s.productCategory).values(
			input.categoryIds.map((categoryId) => ({ productId: product.id, categoryId }))
		);
	}
	return product;
}

export async function setCategoryImageKey(categoryId: number, imageKey: string) {
	await db.update(s.category).set({ imageKey }).where(eq(s.category.id, categoryId));
}

export async function setProductProfileOrCover(
	productId: number,
	role: 'profile' | 'cover',
	storageKey: string
) {
	const patch =
		role === 'profile' ? { profileImageKey: storageKey } : { coverImageKey: storageKey };
	await db.update(s.product).set(patch).where(eq(s.product.id, productId));
}

export async function addProductGalleryItems(
	productId: number,
	items: { storageKey: string; contentType: string; alt?: string }[]
) {
	for (const item of items) {
		await addProductGalleryItem({ productId, ...item });
	}
}

export async function addProductGalleryItem(input: {
	productId: number;
	storageKey: string;
	contentType: string;
	alt?: string;
}) {
	const [last] = await db
		.select({ sortOrder: s.productImage.sortOrder })
		.from(s.productImage)
		.where(eq(s.productImage.productId, input.productId))
		.orderBy(desc(s.productImage.sortOrder))
		.limit(1);
	const sortOrder = (last?.sortOrder ?? -1) + 1;
	const mediaType = mediaKindFromMime(input.contentType);
	await db.insert(s.productImage).values({
		productId: input.productId,
		storageKey: input.storageKey,
		mediaType,
		alt: input.alt,
		sortOrder
	});
}

export async function removeProductGalleryItem(imageId: number) {
	await db.delete(s.productImage).where(eq(s.productImage.id, imageId));
}

export async function setCategorySizeGuide(categoryId: number, sizeGuide: string) {
	await db.update(s.category).set({ sizeGuide }).where(eq(s.category.id, categoryId));
}

export async function upsertCategory(input: {
	slug: string;
	name: string;
	parentId?: number;
	description?: string;
	imageKey?: string;
	sizeGuide?: string;
}) {
	const path = input.parentId ? `${input.parentId}/${input.slug}` : input.slug;
	const existing = await db.select().from(s.category).where(eq(s.category.slug, input.slug));
	if (existing[0]) {
		const [row] = await db
			.update(s.category)
			.set({
			name: input.name,
			description: input.description,
			...(input.sizeGuide !== undefined ? { sizeGuide: input.sizeGuide } : {}),
			...(input.imageKey !== undefined ? { imageKey: input.imageKey } : {})
		})
			.where(eq(s.category.id, existing[0].id))
			.returning();
		return row;
	}
	const [row] = await db
		.insert(s.category)
		.values({
			slug: input.slug,
			name: input.name,
			parentId: input.parentId,
			description: input.description,
			sizeGuide: input.sizeGuide,
			imageKey: input.imageKey,
			path
		})
		.returning();
	return row;
}

export async function adjustInventory(variantId: number, delta: number, actorUserId: string, reason: string) {
	await db.transaction(async (tx) => {
		const [variant] = await tx.select().from(s.productVariant).where(eq(s.productVariant.id, variantId));
		if (!variant) throw new Error('Variant not found');
		await tx
			.update(s.productVariant)
			.set({ stockQty: variant.stockQty + delta })
			.where(eq(s.productVariant.id, variantId));
		await tx.insert(s.inventoryLedger).values({
			variantId,
			delta,
			reason,
			actorUserId
		});
	});
}