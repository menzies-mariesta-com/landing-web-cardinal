import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import type { LineageTag, ProductStatus } from '#lib/domain/enums.ts';
import { desc, eq, or } from 'drizzle-orm';
import {
	deleteStorageObject,
	mediaKindFromMime
} from '#lib/server/storage/products.ts';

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

export async function isStorageKeyReferenced(key: string): Promise<boolean> {
	const [productHit] = await db
		.select({ id: s.product.id })
		.from(s.product)
		.where(or(eq(s.product.profileImageKey, key), eq(s.product.coverImageKey, key)))
		.limit(1);
	if (productHit) return true;

	const [galleryHit] = await db
		.select({ id: s.productImage.id })
		.from(s.productImage)
		.where(eq(s.productImage.storageKey, key))
		.limit(1);
	if (galleryHit) return true;

	const [categoryHit] = await db
		.select({ id: s.category.id })
		.from(s.category)
		.where(eq(s.category.imageKey, key))
		.limit(1);
	if (categoryHit) return true;

	const [reviewHit] = await db
		.select({ id: s.reviewImage.id })
		.from(s.reviewImage)
		.where(eq(s.reviewImage.storageKey, key))
		.limit(1);
	return Boolean(reviewHit);
}

export async function deleteStorageObjectIfUnreferenced(key: string | null | undefined): Promise<void> {
	if (!key) return;
	try {
		if (await isStorageKeyReferenced(key)) return;
		await deleteStorageObject(key);
	} catch {
		// Storage may be unset in dev; DB state remains source of truth.
	}
}

export async function setProductProfileOrCover(
	productId: number,
	role: 'profile' | 'cover',
	storageKey: string
) {
	const [existing] = await db.select().from(s.product).where(eq(s.product.id, productId));
	if (!existing) throw new Error('Product not found');
	const oldKey = role === 'profile' ? existing.profileImageKey : existing.coverImageKey;
	const patch =
		role === 'profile' ? { profileImageKey: storageKey } : { coverImageKey: storageKey };
	await db.update(s.product).set(patch).where(eq(s.product.id, productId));
	if (oldKey && oldKey !== storageKey) {
		await deleteStorageObjectIfUnreferenced(oldKey);
	}
	return { productId, storageKey, kind: role as 'profile' | 'cover' };
}

export async function addProductGalleryItems(
	productId: number,
	items: { storageKey: string; contentType: string; alt?: string }[]
) {
	const inserted = [];
	for (const item of items) {
		inserted.push(await addProductGalleryItem({ productId, ...item }));
	}
	return inserted;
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
	const [row] = await db
		.insert(s.productImage)
		.values({
			productId: input.productId,
			storageKey: input.storageKey,
			mediaType,
			alt: input.alt,
			sortOrder
		})
		.returning();
	return row;
}

export async function removeProductGalleryItem(imageId: number) {
	const [row] = await db.select().from(s.productImage).where(eq(s.productImage.id, imageId));
	if (!row) throw new Error('Gallery item not found');
	await db.delete(s.productImage).where(eq(s.productImage.id, imageId));
	await deleteStorageObjectIfUnreferenced(row.storageKey);
	return { imageId, storageKey: row.storageKey };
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