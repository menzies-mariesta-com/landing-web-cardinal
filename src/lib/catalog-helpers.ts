import { publicUrlForKey } from '#lib/server/storage/products.ts';
import type * as schema from '#lib/server/db/schema';
import { parseProductPriceCurrency, type CatalogBaseCurrency } from '#lib/domain/currency.ts';

type ProductRow = typeof schema.product.$inferSelect;
type VariantRow = typeof schema.productVariant.$inferSelect;
type ImageRow = typeof schema.productImage.$inferSelect;

export function minVariantPrice(variants: VariantRow[]) {
	if (variants.length === 0) return 0;
	return Math.min(...variants.map((v) => v.priceCents));
}

export function primaryImageKey(
	product: Pick<ProductRow, 'id' | 'profileImageKey' | 'coverImageKey'>,
	images: ImageRow[]
): string | undefined {
	if (product.profileImageKey) return product.profileImageKey;
	if (product.coverImageKey) return product.coverImageKey;
	const firstImage = images
		.filter((i) => i.productId === product.id && i.mediaType !== 'video')
		.sort((a, b) => a.sortOrder - b.sortOrder)[0];
	return firstImage?.storageKey;
}

export function productCardPayload(product: ProductRow, variants: VariantRow[], images: ImageRow[]) {
	const key = primaryImageKey(product, images);
	return {
		product: {
			slug: product.slug,
			title: product.title,
			lineageTag: product.lineageTag,
			avgRating: product.avgRating,
			reviewCount: product.reviewCount
		},
		minPriceCents: minVariantPrice(variants.filter((v) => v.productId === product.id)),
		priceCurrency: parseProductPriceCurrency(product.priceCurrency) as CatalogBaseCurrency,
		imageUrl: key ? publicUrlForKey(key) : '/placeholder-product.webp'
	};
}