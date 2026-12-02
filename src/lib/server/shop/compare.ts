import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq, inArray } from 'drizzle-orm';
import { productCardPayload } from '#lib/catalog-helpers.ts';

export async function compareCardsForSlugs(slugs: string[]) {
	if (slugs.length === 0) return [];
	const products = await db.select().from(s.product).where(inArray(s.product.slug, slugs));
	const ordered = slugs
		.map((slug) => products.find((p) => p.slug === slug))
		.filter((p): p is (typeof products)[number] => !!p);
	const ids = ordered.map((p) => p.id);
	if (ids.length === 0) return [];
	const variants = await db.select().from(s.productVariant).where(inArray(s.productVariant.productId, ids));
	const images = await db.select().from(s.productImage).where(inArray(s.productImage.productId, ids));
	return ordered.map((p) => productCardPayload(p, variants, images));
}