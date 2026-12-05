<script lang="ts">
	import { navigating } from '$app/state';
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import CategoryMarquee from '#lib/components/shop/CategoryMarquee.svelte';
	import HomeEmptyState from '#lib/components/shop/HomeEmptyState.svelte';
	import HomePageSkeleton from '#lib/components/shop/HomePageSkeleton.svelte';
	import HomeSectionBeacon from '#lib/components/shop/HomeSectionBeacon.svelte';
	import NetworkOfflineBanner from '#lib/components/shop/NetworkOfflineBanner.svelte';
	import CategoryProductCarousel from '#lib/components/shop/CategoryProductCarousel.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import HomeCinemaHero from '#lib/components/shop/HomeCinemaHero.svelte';
	import StorefrontHeroImage from '#lib/components/shop/StorefrontHeroImage.svelte';
	import StorefrontPerfRoute from '#lib/components/shop/StorefrontPerfRoute.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import { trackStorefrontEvent } from '#lib/analytics/storefront.ts';
	import { LINEAGE_NAV, lineageTooltip } from '#lib/domain/lineage.ts';
	import { STORE_ROOT_CATEGORIES } from '#lib/domain/store-categories.ts';
	import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/home.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data }: PageProps = $props();

	const heroCategories = STORE_ROOT_CATEGORIES.slice(0, 4);
	const showReviews = $derived(data.sections.customerVoices || data.sections.syndicatedReviews);
	const reviewsTitle = $derived(
		data.sections.customerVoices
			? data.sectionCopy.customerVoices.title
			: data.sectionCopy.syndicatedReviews.title
	);
	const reviewsEmpty = $derived(
		data.sections.customerVoices
			? data.sectionCopy.customerVoices.empty
			: data.sectionCopy.syndicatedReviews.empty
	);

	const flashEndsLabel = $derived(
		data.flashEndsAt
			? new Intl.DateTimeFormat(activeBcp47Locale(), {
					dateStyle: 'medium',
					timeStyle: 'short'
				}).format(new Date(data.flashEndsAt))
			: null
	);

	function trackCta(section: string, href: string) {
		trackStorefrontEvent(data.cookieConsent, 'home_section_cta_click', { section, href });
	}
</script>

<StorefrontSeoHead
	title={`${data.hero.title}${m.common_brand_suffix()}`}
	description={data.hero.body?.trim() || data.hero.title}
	path="/"
	jsonLd={data.seoJsonLd}
/>

<StorefrontPerfRoute route="/">
<InnovationUxMarkers theme="flash-sale-theater" />
<NetworkOfflineBanner />

{#if navigating.to}
	<HomePageSkeleton />
{:else}
	{#if data.sections.hero}
		<HomeSectionBeacon section="hero" consent={data.cookieConsent}>
			{#if data.sections.editorialVideo}
				<section class="bg-surface" aria-labelledby="home-hero-title">
					{#if data.sections.abHero}
						<HomeSectionBeacon section="ab-hero" consent={data.cookieConsent}>
							<HomeCinemaHero
								src={data.editorialVideoSrc}
								hero={data.hero}
								categoryLinks={heroCategories}
								primaryCategorySlug={data.heroPrimaryCategory.slug}
								onCta={trackCta}
							/>
						</HomeSectionBeacon>
					{:else}
						<HomeCinemaHero
							src={data.editorialVideoSrc}
							hero={data.hero}
							categoryLinks={heroCategories}
							primaryCategorySlug={data.heroPrimaryCategory.slug}
							onCta={trackCta}
						/>
					{/if}
				</section>
			{:else}
				<section class="bg-surface" aria-labelledby="home-hero-title">
					<div class="c-container grid items-center gap-8 py-10 md:grid-cols-[auto_1fr] md:py-12">
						<StorefrontHeroImage
							alt={m.home_hero_logo_alt()}
							class="mx-auto h-28 w-28 rounded-full object-cover shadow ring-4 ring-brand md:mx-0"
						/>
						<div>
							{#if data.sections.abHero}
								<HomeSectionBeacon section="ab-hero" consent={data.cookieConsent}>
									<p class="text-xs font-semibold tracking-widest text-brand uppercase">{data.hero.kicker}</p>
									<h1 id="home-hero-title" class="mt-1 text-3xl font-bold text-ink md:text-4xl">
										{data.hero.title}
									</h1>
									{#if data.hero.body?.trim()}
										<p class="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted md:text-base">{data.hero.body}</p>
									{/if}
								</HomeSectionBeacon>
							{:else}
								<p class="text-xs font-semibold tracking-widest text-brand uppercase">{data.hero.kicker}</p>
								<h1 id="home-hero-title" class="mt-1 text-3xl font-bold text-ink md:text-4xl">{data.hero.title}</h1>
								{#if data.hero.body?.trim()}
									<p class="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted md:text-base">{data.hero.body}</p>
								{/if}
							{/if}
							<div class="mt-5 flex flex-wrap gap-2">
								{#each heroCategories as cat (cat.slug)}
									<a
										href={`/c/${cat.slug}`}
										class="{cat.slug === data.heroPrimaryCategory.slug
											? 'c-btn-primary'
											: 'c-btn-secondary'} min-h-11 px-4 py-2.5"
										onclick={() => trackCta('hero', `/c/${cat.slug}`)}
									>
										{cat.name}
									</a>
								{/each}
							</div>
							{#if data.sections.lineageTags}
								<HomeSectionBeacon section="lineage-tags" consent={data.cookieConsent}>
									<div class="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
										<span class="font-semibold text-ink">{data.merch.sections['lineage-tags'].title ?? m.shop_lineage_tags()}</span>
										{#each LINEAGE_NAV as line (line.tag)}
											<a
												class="c-badge min-h-9 inline-flex items-center no-underline hover:border-brand"
												href={`/search?lineage=${line.tag}`}
												title={lineageTooltip(line.tag)}
												aria-label={m.common_browse_lineage({ label: line.label })}
												onclick={() => trackCta('lineage-tags', `/search?lineage=${line.tag}`)}
											>
												{line.label}
											</a>
										{/each}
									</div>
								</HomeSectionBeacon>
							{/if}
							{#if data.editorialVideoNote}
								<p class="mt-3 text-xs text-ink-muted" data-editorial-placeholder="true">
									{m.home_editorial_video({ note: data.editorialVideoNote })}
								</p>
							{/if}
						</div>
					</div>
				</section>
			{/if}
		</HomeSectionBeacon>
	{/if}

	{#if data.sections.marquee}
		<HomeSectionBeacon section="category-marquee" consent={data.cookieConsent}>
			{#if data.marqueeCategories.length}
				<CategoryMarquee categories={data.marqueeCategories} title={data.sectionCopy.marquee.title} />
			{:else}
				<div class="c-container py-6">
					<HomeEmptyState
						title={data.sectionCopy.marquee.title}
						message={data.sectionCopy.marquee.empty}
						primaryHref="/search"
						primaryLabel={m.common_open_search()}
					/>
				</div>
			{/if}
		</HomeSectionBeacon>
	{/if}

	{#if data.sections.flashSales}
		<HomeSectionBeacon section="flash-sales" consent={data.cookieConsent}>
			<section class="bg-surface-muted py-10" aria-labelledby="home-flash-title">
				<div class="c-container space-y-4">
					<div class="flex flex-wrap items-baseline justify-between gap-2">
						<h2 id="home-flash-title" class="text-xl font-bold text-ink">{data.sectionCopy.flashSales.title}</h2>
						{#if flashEndsLabel}
							<p class="text-sm text-ink-muted">
								<span class="font-medium text-ink">{m.common_ends()}</span>
								<time datetime={new Date(data.flashEndsAt!).toISOString()}>{flashEndsLabel}</time>
							</p>
						{/if}
					</div>
					{#if data.flashCards.length}
						<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
							{#each data.flashCards as card (card.product.slug)}
								<ProductCard {...card} />
							{/each}
						</div>
					{:else}
						<HomeEmptyState
							title={data.sectionCopy.flashSales.title}
							message={data.sectionCopy.flashSales.empty}
							primaryHref="/search"
						/>
					{/if}
				</div>
			</section>
		</HomeSectionBeacon>
	{/if}

	{#if data.sections.featured}
		<HomeSectionBeacon section="featured" consent={data.cookieConsent}>
			<section class="c-container space-y-12 py-10" aria-label={data.sectionCopy.featured.title}>
				{#each data.byCategory as row (row.slug)}
					{#if row.cards.length || row.lines.length}
						<CategoryProductCarousel
							title={row.name}
							description={row.description}
							categoryHref={`/c/${row.slug}`}
							lines={row.lines}
							cards={row.cards}
							seeMoreLabel={m.common_see_all()}
						/>
					{/if}
				{:else}
					<HomeEmptyState
						title={data.sectionCopy.featured.title}
						message={data.sectionCopy.featured.empty}
						primaryHref="/search"
						primaryLabel={m.common_browse_catalog()}
					/>
				{/each}
			</section>
		</HomeSectionBeacon>
	{/if}

	{#if showReviews}
		<HomeSectionBeacon
			section={data.sections.customerVoices ? 'customer-voices' : 'syndicated-reviews'}
			consent={data.cookieConsent}
		>
			{#if data.sections.syndicatedReviews && data.sections.customerVoices}
				<HomeSectionBeacon section="syndicated-reviews" consent={data.cookieConsent}>
					<span class="sr-only">{m.shop_syndicated_sr()}</span>
				</HomeSectionBeacon>
			{/if}
			<section class="bg-surface-muted py-10" aria-labelledby="home-reviews-title">
				<div class="c-container space-y-4">
					<h2 id="home-reviews-title" class="text-xl font-bold text-ink">{reviewsTitle}</h2>
					{#if data.customerVoices.length}
						<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{#each data.customerVoices as row (row.review.id)}
								<article class="c-card flex min-h-[11rem] flex-col p-4">
									<StarRating value={row.review.rating} />
									<blockquote class="mt-2 line-clamp-4 flex-1 text-sm text-ink-muted">
										<p>{row.review.body}</p>
									</blockquote>
									<a
										class="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-brand no-underline hover:underline"
										href={`/p/${row.product.slug}#reviews`}
										onclick={() =>
											trackCta(
												data.sections.customerVoices ? 'customer-voices' : 'syndicated-reviews',
												`/p/${row.product.slug}#reviews`
											)}
									>
										{m.shop_view_product({ title: row.product.title })}
									</a>
								</article>
							{/each}
						</div>
					{:else}
						<HomeEmptyState
							title={reviewsTitle}
							message={reviewsEmpty}
							primaryHref="/search"
							primaryLabel={m.common_browse_catalog()}
						/>
					{/if}
				</div>
			</section>
		</HomeSectionBeacon>
	{/if}
{/if}
</StorefrontPerfRoute>