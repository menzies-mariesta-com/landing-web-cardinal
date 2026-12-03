import type { PageServerLoad } from './$types';
import { catalogPriceBoundsCents, listCategories, listProducts } from '#lib/server/catalog/index.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';
import type { LineageTag } from '#lib/domain/enums.ts';
import { displayMajorToCatalogMinor } from '#lib/currency/money.ts';
import type { ShopDisplayCurrency } from '#lib/domain/currency.ts';

export const load: PageServerLoad = async ({ url, parent }) => {
	const { displayCurrency, usdToMmk, catalogBaseCurrency } = await parent();
	const lineage = url.searchParams.get('lineage') as LineageTag | null;
	const category = url.searchParams.get('category') ?? undefined;
	const q = url.searchParams.get('q') ?? undefined;
	const sort = (url.searchParams.get('sort') as 'newest' | 'price_asc' | 'price_desc' | 'rating') ?? 'newest';
	const disp = displayCurrency as ShopDisplayCurrency;
	const minRaw = url.searchParams.get('min');
	const maxRaw = url.searchParams.get('max');
	const min = minRaw
		? displayMajorToCatalogMinor(Number(minRaw), disp, catalogBaseCurrency, usdToMmk)
		: undefined;
	const max = maxRaw
		? displayMajorToCatalogMinor(Number(maxRaw), disp, catalogBaseCurrency, usdToMmk)
		: undefined;
	const minRating = url.searchParams.get('rating') ? Number(url.searchParams.get('rating')) : undefined;
	const page = Number(url.searchParams.get('page') ?? '1');

	const priceBounds = await catalogPriceBoundsCents();
	const allCategories = await listCategories();
	const rootCategories = allCategories
		.filter((c) => !c.parentId)
		.map((c) => ({ slug: c.slug, name: c.name }));

	const result = await listProducts({
		lineage: lineage ?? undefined,
		categorySlug: category,
		q,
		sort,
		minPriceCents: min,
		maxPriceCents: max,
		minRating,
		page
	});

	return {
		cards: result.products.map((p) => productCardPayload(p, result.variants, result.images)),
		total: result.total,
		page: result.page,
		pageSize: result.pageSize,
		rootCategories,
		priceBounds,
		displayCurrency,
		catalogBaseCurrency,
		usdToMmk,
		filters: {
			lineage,
			category,
			q,
			sort,
			min: url.searchParams.get('min'),
			max: url.searchParams.get('max'),
			minRating,
			rating: minRating
		}
	};
};