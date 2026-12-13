import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';
import { publicUrlForKey } from '#lib/server/storage/products.ts';
import { catalogMinorToSettlementMinor, sumCatalogLinesInSettlementMinor } from '#lib/currency/money.ts';
import { parseProductPriceCurrency, type ShopDisplayCurrency } from '#lib/domain/currency.ts';

function newGuestToken() {
	return crypto.randomUUID();
}

export { newGuestToken };

export async function getOrCreateCart(userId?: string, guestToken?: string) {
	if (userId) {
		const [existing] = await db.select().from(s.cart).where(eq(s.cart.userId, userId));
		if (existing) return existing;
		const [created] = await db.insert(s.cart).values({ userId }).returning();
		return created;
	}

	const token = guestToken ?? newGuestToken();
	const [existing] = await db.select().from(s.cart).where(eq(s.cart.guestToken, token));
	if (existing) return existing;
	const [created] = await db.insert(s.cart).values({ guestToken: token }).returning();
	return created;
}

export async function mergeGuestCartIntoUser(guestToken: string, userId: string) {
	const [guestCart] = await db.select().from(s.cart).where(eq(s.cart.guestToken, guestToken));
	if (!guestCart) return;

	const userCart = await getOrCreateCart(userId);
	const guestLines = await db.select().from(s.cartLine).where(eq(s.cartLine.cartId, guestCart.id));

	for (const line of guestLines) {
		const [existing] = await db
			.select()
			.from(s.cartLine)
			.where(and(eq(s.cartLine.cartId, userCart.id), eq(s.cartLine.variantId, line.variantId)));
		if (existing) {
			await db
				.update(s.cartLine)
				.set({ qty: Math.max(existing.qty, line.qty) })
				.where(eq(s.cartLine.id, existing.id));
		} else {
			await db.insert(s.cartLine).values({
				cartId: userCart.id,
				variantId: line.variantId,
				qty: line.qty
			});
		}
	}

	await db.delete(s.cart).where(eq(s.cart.id, guestCart.id));
}

export async function getCartDetails(cartId: number) {
	const lines = await db
		.select({
			line: s.cartLine,
			variant: s.productVariant,
			product: s.product,
			image: s.productImage
		})
		.from(s.cartLine)
		.innerJoin(s.productVariant, eq(s.cartLine.variantId, s.productVariant.id))
		.innerJoin(s.product, eq(s.productVariant.productId, s.product.id))
		.leftJoin(
			s.productImage,
			and(eq(s.productImage.productId, s.product.id), eq(s.productImage.sortOrder, 0))
		)
		.where(eq(s.cartLine.cartId, cartId));

	return lines.map((row) => ({
		...row.line,
		variant: row.variant,
		product: row.product,
		imageUrl: row.image ? publicUrlForKey(row.image.storageKey) : null,
		lineTotalCents: row.variant.priceCents * row.line.qty
	}));
}

export async function addToCart(cartId: number, variantId: number, qty: number) {
	const available = await availableStock(variantId);
	if (qty > available) throw new Error('Insufficient stock');

	const [existing] = await db
		.select()
		.from(s.cartLine)
		.where(and(eq(s.cartLine.cartId, cartId), eq(s.cartLine.variantId, variantId)));

	if (existing) {
		const newQty = existing.qty + qty;
		if (newQty > available) throw new Error('Insufficient stock');
		await db.update(s.cartLine).set({ qty: newQty }).where(eq(s.cartLine.id, existing.id));
	} else {
		await db.insert(s.cartLine).values({ cartId, variantId, qty });
	}
}

export async function removeCartLine(cartId: number, lineId: number) {
	const [line] = await db.select().from(s.cartLine).where(eq(s.cartLine.id, lineId));
	if (!line || line.cartId !== cartId) throw new Error('Invalid line');
	await db.delete(s.cartLine).where(eq(s.cartLine.id, lineId));
}

export async function setCartQty(cartId: number, lineId: number, qty: number) {
	if (qty <= 0) {
		await db.delete(s.cartLine).where(eq(s.cartLine.id, lineId));
		return;
	}
	const [line] = await db.select().from(s.cartLine).where(eq(s.cartLine.id, lineId));
	if (!line || line.cartId !== cartId) throw new Error('Invalid line');
	const available = await availableStock(line.variantId);
	if (qty > available) throw new Error('Insufficient stock');
	await db.update(s.cartLine).set({ qty }).where(eq(s.cartLine.id, lineId));
}

export async function cartSubtotalCents(
	cartId: number,
	settlement: ShopDisplayCurrency,
	usdToMmk: number
) {
	const lines = await getCartDetails(cartId);
	return sumCatalogLinesInSettlementMinor(
		lines.map((l) => ({
			minor: l.variant.priceCents,
			qty: l.qty,
			lineCatalogBase: parseProductPriceCurrency(l.product.priceCurrency)
		})),
		settlement,
		usdToMmk
	);
}

export function cartLineDisplayTotalCents(
	line: Awaited<ReturnType<typeof getCartDetails>>[number],
	settlement: ShopDisplayCurrency,
	usdToMmk: number
): number {
	return catalogMinorToSettlementMinor(
		line.variant.priceCents * line.qty,
		parseProductPriceCurrency(line.product.priceCurrency),
		settlement,
		usdToMmk
	);
}

export async function countCartItems(cartId: number) {
	const [{ count }] = await db
		.select({ count: sql<number>`coalesce(sum(qty),0)::int` })
		.from(s.cartLine)
		.where(eq(s.cartLine.cartId, cartId));
	return count;
}

async function availableStock(variantId: number) {
	const [v] = await db.select().from(s.productVariant).where(eq(s.productVariant.id, variantId));
	if (!v) return 0;
	return v.stockQty - v.reservedQty;
}