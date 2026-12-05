import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getProductBySlug, relatedProducts } from '#lib/server/catalog/index.ts';
import {
	listProductReviews,
	createReview,
	listQuestions,
	addQuestion,
	listHelpfulVotesForUser,
	reportReview,
	productRatingHistogram
} from '#lib/server/reviews/index.ts';
import {
	coerceProductHighlights,
	coerceProductSpecSections
} from '#lib/domain/product-pdp.ts';
import { userMayReviewProduct, verifiedOrderLineForProduct } from '#lib/server/reviews/eligibility.ts';
import { addToCart } from '#lib/server/cart/index.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';
import { publicUrlForKey } from '#lib/server/storage/products.ts';
import { toggleWishlist } from '#lib/server/wishlist/index.ts';
import {
	readCompareSlugs,
	readConsent,
	recordRecentProduct,
	toggleCompareSlug
} from '#lib/server/shop/preference-cookies.ts';
import { listActiveFlashSales } from '#lib/server/shop/flash-sales.ts';
import { preferencesAllowed } from '#lib/domain/shop-cookies.ts';
import { verifyProductPreviewToken } from '#lib/server/admin/preview-tokens.ts';
import { catalogMinorToDisplayMajorString } from '#lib/currency/money.ts';
import { parseProductPriceCurrency } from '#lib/domain/currency.ts';

export const load: PageServerLoad = async ({ params, url, parent, cookies }) => {
	const layout = await parent();
	const secure = url.protocol === 'https:';
	const detail = await getProductBySlug(params.slug);
	if (!detail) throw error(404, 'Product not found');

	const previewToken = url.searchParams.get('preview');
	let draftPreview = false;
	if (detail.product.status !== 'active') {
		if (!previewToken || !(await verifyProductPreviewToken(detail.product.id, previewToken))) {
			throw error(404, 'Product not found');
		}
		draftPreview = true;
	} else {
		recordRecentProduct(cookies, params.slug, secure);
	}

	const starFilter = url.searchParams.get('stars');
	const minRating = starFilter ? Number(starFilter) : undefined;
	const activeStarFilter =
		minRating && Number.isFinite(minRating) && minRating >= 1 && minRating <= 5 ? minRating : null;
	const reviews = await listProductReviews(detail.product.id, 'approved', activeStarFilter ?? undefined);
	const reviewIds = reviews.map((r) => r.id);
	const helpfulVoted =
		layout.user && reviewIds.length
			? await listHelpfulVotesForUser(layout.user.id, reviewIds)
			: new Set<number>();
	const reviewsForView = reviews.map((r) => ({
		...r,
		imageUrls: r.images.map((img) => publicUrlForKey(img.storageKey)),
		verifiedPurchase: Boolean(r.orderLineId),
		viewerMarkedHelpful: helpfulVoted.has(r.id)
	}));
	const questions = await listQuestions(detail.product.id);
	const related = await relatedProducts(detail.product.id, detail.product.lineageTag);
	const relatedCards = related.products.map((p) =>
		productCardPayload(p, related.variants, related.images)
	);

	const images = detail.images.map((i) => ({
		...i,
		url: publicUrlForKey(i.storageKey)
	}));
	const profileUrl = detail.product.profileImageKey
		? publicUrlForKey(detail.product.profileImageKey)
		: null;
	const coverUrl = detail.product.coverImageKey ? publicUrlForKey(detail.product.coverImageKey) : null;

	type Slide = { id: number | string; url: string; mediaType: 'image' | 'video'; alt?: string | null };
	const mediaSlides: Slide[] = [];
	if (coverUrl) mediaSlides.push({ id: 'cover', url: coverUrl, mediaType: 'image', alt: 'Cover' });
	for (const img of images) {
		mediaSlides.push({
			id: img.id,
			url: img.url,
			mediaType: img.mediaType,
			alt: img.alt
		});
	}
	if (!coverUrl && profileUrl) {
		mediaSlides.unshift({ id: 'profile', url: profileUrl, mediaType: 'image', alt: 'Profile' });
	}
	const minPrice = Math.min(...detail.variants.map((v) => v.priceCents));
	const jsonPriceCurrency = layout.displayCurrency;
	const productPriceCurrency = parseProductPriceCurrency(detail.product.priceCurrency);
	const jsonPriceAmount = catalogMinorToDisplayMajorString(
		minPrice,
		layout.displayCurrency,
		productPriceCurrency,
		layout.usdToMmk
	);
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Product',
		name: detail.product.title,
		description: detail.product.description,
		sku: detail.variants[0]?.sku,
		aggregateRating:
			detail.product.reviewCount > 0
				? {
						'@type': 'AggregateRating',
						ratingValue: detail.product.avgRating,
						reviewCount: detail.product.reviewCount
					}
				: undefined,
		offers: {
			'@type': 'Offer',
			priceCurrency: jsonPriceCurrency,
			price: jsonPriceAmount,
			availability:
				detail.variants.some((v) => v.stockQty > v.reservedQty)
					? 'https://schema.org/InStock'
					: 'https://schema.org/OutOfStock'
		}
	};

	const flashSales = await listActiveFlashSales();
	const flash = flashSales.find((f) => f.productSlug === params.slug);
	const sizeGuides = detail.categories
		.filter((c) => c.sizeGuide?.trim())
		.map((c) => ({ name: c.name, body: c.sizeGuide!.trim() }));
	const compareSlugs = readCompareSlugs(cookies);
	const canReview = layout.user
		? await userMayReviewProduct(layout.user.id, detail.product.id)
		: false;

	const ratingHistogram = await productRatingHistogram(detail.product.id);
	const highlights = coerceProductHighlights(detail.product.highlights);
	const specSections = coerceProductSpecSections(detail.product.specSections);
	const boxContents = detail.product.boxContents?.trim() || null;

	return {
		...detail,
		inCompareList: compareSlugs.includes(params.slug),
		prefsEnabled: preferencesAllowed(readConsent(cookies)),
		flashLabel: flash?.label ?? (flash ? 'Flash sale' : null),
		flashEndsAt: flash?.endsAt ?? null,
		sizeGuides,
		jsonLd,
		images,
		mediaSlides,
		profileUrl,
		coverUrl,
		reviews: reviewsForView,
		activeStarFilter,
		reviewImages: reviewsForView.flatMap((r) => r.imageUrls),
		questions,
		related: relatedCards,
		cartId: layout.cartId,
		canReview,
		draftPreview,
		highlights,
		specSections,
		boxContents,
		ratingHistogram
	};
};

export const actions: Actions = {
	addToCart: async (event) => {
		const form = await event.request.formData();
		const variantId = Number(form.get('variantId'));
		const qty = Number(form.get('qty') ?? 1);
		try {
			await addToCart(event.locals.cartId!, variantId, qty);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Could not add to cart' });
		}
		return { success: true };
	},
	review: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Sign in to review' });
		const form = await event.request.formData();
		const productId = Number(form.get('productId'));
		const allowed = await userMayReviewProduct(event.locals.user.id, productId);
		if (!allowed) {
			return fail(403, {
				message: 'Reviews are only available after your order for this item is delivered.'
			});
		}
		const rating = Number(form.get('rating'));
		const body = String(form.get('body') ?? '');
		const verified = await verifiedOrderLineForProduct(event.locals.user.id, productId);
		if (!verified) {
			return fail(403, { message: 'No verified purchase found for this product.' });
		}
		const userId = event.locals.user.id;
		const imageKeys = form
			.getAll('imageKey')
			.map((v) => String(v).trim())
			.filter((key) => key.startsWith(`reviews/${productId}/${userId}/`));
		await createReview({
			productId,
			userId,
			rating,
			title: String(form.get('title') ?? ''),
			body,
			orderLineId: verified.orderLineId,
			imageKeys
		});
		return { reviewPending: true };
	},
	reportReview: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Sign in to report' });
		const form = await event.request.formData();
		const reviewId = Number(form.get('reviewId'));
		const reason = String(form.get('reason') ?? '');
		try {
			await reportReview(reviewId, event.locals.user.id, reason);
		} catch (e) {
			return fail(400, { message: e instanceof Error ? e.message : 'Could not report' });
		}
		return { reviewReported: true };
	},
	question: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Sign in to ask' });
		const form = await event.request.formData();
		await addQuestion(Number(form.get('productId')), event.locals.user.id, String(form.get('body')));
		return { questionAdded: true };
	},
	wishlist: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Sign in' });
		await toggleWishlist(event.locals.user.id, Number((await event.request.formData()).get('productId')));
		return { wishlistToggled: true };
	},
	compare: async (event) => {
		const slug = event.params.slug;
		if (!slug) return fail(400, { message: 'Missing product' });
		if (!preferencesAllowed(readConsent(event.cookies))) {
			return fail(403, { message: 'Accept preference cookies to use compare' });
		}
		const list = toggleCompareSlug(event.cookies, slug, event.url.protocol === 'https:');
		return { compareCount: list.length, inCompareList: list.includes(slug) };
	}
};