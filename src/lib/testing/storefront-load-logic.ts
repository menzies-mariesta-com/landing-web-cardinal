import type { LineageTag } from '#lib/domain/enums.ts';

/** Mirrors /c/[...slug] load: resolve leaf category slug from a path param. */
export function categoryLeafSlug(slugParam: string): string {
	return slugParam.includes('/') ? slugParam.split('/').at(-1)! : slugParam;
}

export type CheckoutSuccessLoadInput = {
	orderNumber: string | null;
	paymentQuery: string | null;
	orderPaymentMethod: string | null | undefined;
};

/** Mirrors /checkout/success load: bank instructions visibility. */
export function checkoutSuccessFlags(input: CheckoutSuccessLoadInput) {
	const showBankInstructions =
		input.paymentQuery === 'bank' || input.orderPaymentMethod === 'bank_transfer';
	return {
		hasOrder: Boolean(input.orderNumber),
		showBankInstructions
	};
}

export type SearchFiltersParsed = {
	lineage: LineageTag | null;
	category: string | undefined;
	q: string | undefined;
	sort: 'newest' | 'price_asc' | 'price_desc' | 'rating';
	page: number;
	minRating: number | undefined;
};

const SEARCH_SORTS = new Set(['newest', 'price_asc', 'price_desc', 'rating']);

/** Mirrors /search load: URL search params to filter state (no DB). */
export function searchFiltersFromUrl(searchParams: URLSearchParams): SearchFiltersParsed {
	const lineageRaw = searchParams.get('lineage');
	const lineage =
		lineageRaw === 'relic' || lineageRaw === 'archive' || lineageRaw === 'genesis'
			? lineageRaw
			: null;
	const sortRaw = searchParams.get('sort') ?? 'newest';
	const sort = SEARCH_SORTS.has(sortRaw)
		? (sortRaw as SearchFiltersParsed['sort'])
		: 'newest';
	const ratingRaw = searchParams.get('rating');
	const minRating = ratingRaw ? Number(ratingRaw) : undefined;
	const page = Number(searchParams.get('page') ?? '1');
	return {
		lineage,
		category: searchParams.get('category') ?? undefined,
		q: searchParams.get('q') ?? undefined,
		sort,
		page: Number.isFinite(page) && page > 0 ? page : 1,
		minRating: minRating && Number.isFinite(minRating) ? minRating : undefined
	};
}

/** Mirrors /p/[slug] load: star filter from query string. */
export function productStarFilter(searchParams: URLSearchParams): number | null {
	const starFilter = searchParams.get('stars');
	const minRating = starFilter ? Number(starFilter) : undefined;
	if (minRating && Number.isFinite(minRating) && minRating >= 1 && minRating <= 5) {
		return minRating;
	}
	return null;
}