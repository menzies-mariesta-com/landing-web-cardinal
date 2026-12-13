import type { PageServerLoad } from './$types';
import { listCategories, listProducts } from '#lib/server/catalog/index.ts';
import { productCardPayload } from '#lib/catalog-helpers.ts';
import { STORE_ROOT_CATEGORIES } from '#lib/domain/store-categories.ts';
import { publicUrlForKey } from '#lib/server/storage/products.ts';
import { listActiveFlashSales } from '#lib/server/shop/flash-sales.ts';
import { compareCardsForSlugs } from '#lib/server/shop/compare.ts';
import { listSyndicatedReviews } from '#lib/server/reviews/index.ts';
import {
	HOME_FEATURED_COLLECTION_SLUG,
	getFeaturedCollectionBySlug,
	homeFeaturedProductCards
} from '#lib/server/admin/featured-collections.ts';
import { HERO_AB_COOKIE, pickHeroVariant, type HeroVariant } from '#lib/domain/hero-ab.ts';
import { heroMessageCopy } from '#lib/i18n/hero-messages.ts';
import * as m from '#lib/paraglide/messages.js';
import { loadHomeMerchandising } from '#lib/server/shop/home-merchandising.ts';
import {
	isSectionEnabled,
	mergeHeroCopy,
	sectionEmptyMessage,
	sectionTitle
} from '#lib/domain/home-merchandising.ts';
import { HERO_EDITORIAL_VIDEO_SRC } from '#lib/domain/hero-editorial.ts';
import { itemListJsonLd, organizationJsonLd, type JsonLd } from '#lib/perf/storefront-seo.ts';

const CATEGORY_PLACEHOLDER = '/placeholder-product.webp';

export const load: PageServerLoad = async ({ cookies, parent, url }) => {
	const { cookieConsent } = await parent();
	const merch = await loadHomeMerchandising();
	const secure = url.protocol === 'https:';
	const existing = cookies.get(HERO_AB_COOKIE) as HeroVariant | undefined;
	let heroVariant: HeroVariant;
	if (merch.forcedHeroVariant) {
		heroVariant = merch.forcedHeroVariant;
	} else if (!merch.abHeroEnabled) {
		heroVariant = 'a';
	} else {
		heroVariant = pickHeroVariant(existing);
	}
	if (merch.forcedHeroVariant || !merch.abHeroEnabled || !existing) {
		cookies.set(HERO_AB_COOKIE, heroVariant, {
			path: '/',
			maxAge: 60 * 60 * 24 * 30,
			httpOnly: false,
			sameSite: 'lax',
			secure
		});
	}
	const hero = mergeHeroCopy(heroVariant, heroMessageCopy(heroVariant), merch);
	const heroPrimaryCategory =
		STORE_ROOT_CATEGORIES.find((c) => c.slug === hero.primaryCtaSlug) ?? STORE_ROOT_CATEGORIES[0];
	const allCategories = await listCategories();
	const dbRoots = allCategories.filter((c) => !c.parentId);
	const marqueeCategories = dbRoots.map((c) => ({
		slug: c.slug,
		name: c.name,
		description: c.description,
		imageUrl: c.imageKey ? publicUrlForKey(c.imageKey) : CATEGORY_PLACEHOLDER
	}));
	const homeCollection = await getFeaturedCollectionBySlug(HOME_FEATURED_COLLECTION_SLUG);
	const featuredTitle = homeCollection?.title?.trim() || sectionTitle(merch, 'featured', m.shop_featured_picks());

	const curated = await homeFeaturedProductCards(8);
	let cards = curated;
	if (!cards) {
		const featured = await listProducts({ pageSize: 8, sort: 'rating' });
		cards = featured.products.map((p) => productCardPayload(p, featured.variants, featured.images));
	}

	const childrenByParentId = new Map<number, { slug: string; name: string }[]>();
	for (const c of allCategories) {
		if (!c.parentId) continue;
		const list = childrenByParentId.get(c.parentId) ?? [];
		list.push({ slug: c.slug, name: c.name });
		childrenByParentId.set(c.parentId, list);
	}

	const byCategory = await Promise.all(
		dbRoots.map(async (root) => {
			const res = await listProducts({
				categorySlug: root.slug,
				categoryIncludeDescendants: true,
				pageSize: 12,
				sort: 'newest'
			});
			return {
				slug: root.slug,
				name: root.name,
				description: root.description,
				lines: childrenByParentId.get(root.id) ?? [],
				cards: res.products.map((p) => productCardPayload(p, res.variants, res.images))
			};
		})
	);

	const flashWindows = await listActiveFlashSales();
	const flashEndsAt =
		flashWindows.length > 0
			? flashWindows.reduce((earliest, row) => {
					const t = new Date(row.endsAt).getTime();
					return t < earliest ? t : earliest;
				}, new Date(flashWindows[0].endsAt).getTime())
			: null;
	const flashCards = flashWindows.length
		? await compareCardsForSlugs(flashWindows.map((f) => f.productSlug))
		: [];

	const customerVoices = await listSyndicatedReviews(6);

	const origin = url.origin;
	const seoJsonLd: JsonLd[] = [organizationJsonLd(origin)];
	const seoListCards = byCategory.flatMap((row) => row.cards).slice(0, 12);
	const listLd = itemListJsonLd(
		origin,
		(seoListCards.length ? seoListCards : cards).slice(0, 12).map((card) => ({
			name: card.product.title,
			url: `/p/${card.product.slug}`
		}))
	);
	if (listLd) seoJsonLd.push(listLd);

	return {
		featured: cards,
		featuredTitle,
		byCategory,
		marqueeCategories,
		flashWindows,
		flashEndsAt,
		flashCards,
		customerVoices,
		hero,
		heroVariant,
		heroPrimaryCategory: { slug: heroPrimaryCategory.slug, name: heroPrimaryCategory.name },
		merch,
		cookieConsent,
		sectionCopy: {
			flashSales: {
				title: sectionTitle(merch, 'flash-sales', m.shop_flash_sales()),
				empty: sectionEmptyMessage(merch, 'flash-sales')
			},
			customerVoices: {
				title: sectionTitle(merch, 'customer-voices', m.shop_customer_voices()),
				empty: sectionEmptyMessage(merch, 'customer-voices')
			},
			syndicatedReviews: {
				title: sectionTitle(merch, 'syndicated-reviews', m.shop_syndicated_reviews()),
				empty: sectionEmptyMessage(merch, 'syndicated-reviews')
			},
			marquee: {
				title: sectionTitle(merch, 'category-marquee', m.shop_categories()),
				empty: sectionEmptyMessage(merch, 'category-marquee')
			},
			featured: {
				title: featuredTitle,
				empty: sectionEmptyMessage(merch, 'featured')
			}
		},
		sections: {
			hero: isSectionEnabled(merch, 'hero'),
			abHero: isSectionEnabled(merch, 'ab-hero'),
			flashSales: isSectionEnabled(merch, 'flash-sales'),
			customerVoices: isSectionEnabled(merch, 'customer-voices'),
			featured: isSectionEnabled(merch, 'featured'),
			syndicatedReviews: isSectionEnabled(merch, 'syndicated-reviews'),
			marquee: isSectionEnabled(merch, 'category-marquee'),
			lineageTags: isSectionEnabled(merch, 'lineage-tags'),
			editorialVideo: isSectionEnabled(merch, 'editorial-video')
		},
		editorialVideoSrc: HERO_EDITORIAL_VIDEO_SRC,
		editorialVideoNote: merch.editorialVideoNote,
		seoJsonLd
	};
};