import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, inArray, sql } from 'drizzle-orm';

async function getOrCreateWishlist(userId: string) {
	const [existing] = await db.select().from(s.wishlist).where(eq(s.wishlist.userId, userId));
	if (existing) return existing;
	const [created] = await db.insert(s.wishlist).values({ userId }).returning();
	return created;
}

export async function listWishlist(userId: string) {
	const wish = await getOrCreateWishlist(userId);
	const rows = await db
		.select({ item: s.wishlistItem, product: s.product })
		.from(s.wishlistItem)
		.innerJoin(s.product, eq(s.wishlistItem.productId, s.product.id))
		.where(eq(s.wishlistItem.wishlistId, wish.id));

	const productIds = rows.map((r) => r.product.id);
	if (!productIds.length) return rows.map((r) => ({ ...r, stockQty: 0 }));

	const stockRows = await db
		.select({
			productId: s.productVariant.productId,
			stockQty: sql<number>`coalesce(sum(${s.productVariant.stockQty}), 0)`.mapWith(Number)
		})
		.from(s.productVariant)
		.where(inArray(s.productVariant.productId, productIds))
		.groupBy(s.productVariant.productId);

	const stockByProduct = new Map(stockRows.map((r) => [r.productId, r.stockQty]));
	return rows.map((r) => ({ ...r, stockQty: stockByProduct.get(r.product.id) ?? 0 }));
}

export async function toggleWishlist(userId: string, productId: number) {
	const wish = await getOrCreateWishlist(userId);
	const [existing] = await db
		.select()
		.from(s.wishlistItem)
		.where(and(eq(s.wishlistItem.wishlistId, wish.id), eq(s.wishlistItem.productId, productId)));
	if (existing) {
		await db.delete(s.wishlistItem).where(eq(s.wishlistItem.id, existing.id));
		return false;
	}
	await db.insert(s.wishlistItem).values({ wishlistId: wish.id, productId });
	return true;
}