<script lang="ts">
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import PriceRangeSlider from '#lib/components/shop/PriceRangeSlider.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import StorefrontEmptyState from '#lib/components/shop/StorefrontEmptyState.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { itemListJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import { LINEAGE_TAG_DESCRIPTIONS, LINEAGE_TAG_LABELS } from '#lib/domain/lineage.ts';
	import type { PageProps } from './$types';
	import type { LineageTag } from '#lib/domain/enums.ts';
	import { catalogMinorToDisplayMajor, displayMajorToCatalogMinor } from '#lib/currency/money.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/search.ts';
	import * as m from '#lib/paraglide/messages.js';

	void I18N_STOREFRONT_ROUTE;

	let { data }: PageProps = $props();

	let sliderMinCents = $state<number | undefined>(undefined);
	let sliderMaxCents = $state<number | undefined>(undefined);

	let category = $state('');
	let lineage = $state('');
	let rating = $state('');
	let sort = $state('newest');

	$effect.pre(() => {
		sliderMinCents = data.filters.min
			? displayMajorToCatalogMinor(
					Number(data.filters.min),
					data.displayCurrency,
					data.catalogBaseCurrency,
					data.usdToMmk
				)
			: undefined;
		sliderMaxCents = data.filters.max
			? displayMajorToCatalogMinor(
					Number(data.filters.max),
					data.displayCurrency,
					data.catalogBaseCurrency,
					data.usdToMmk
				)
			: undefined;
		category = data.filters.category ?? '';
		lineage = data.filters.lineage ?? '';
		rating = data.filters.rating ? String(data.filters.rating) : '';
		sort = data.filters.sort ?? 'newest';
	});

	const sortOptions = $derived([
		{ value: 'newest', label: m.search_sort_newest() },
		{ value: 'price_asc', label: m.search_sort_price_asc() },
		{ value: 'price_desc', label: m.search_sort_price_desc() },
		{ value: 'rating', label: m.search_sort_rating() }
	]);

	const hiddenMin = $derived(
		sliderMinCents !== undefined && sliderMinCents > data.priceBounds.min
			? String(
					Math.floor(
						catalogMinorToDisplayMajor(
							sliderMinCents,
							data.displayCurrency,
							data.catalogBaseCurrency,
							data.usdToMmk
						)
					)
				)
			: ''
	);
	const hiddenMax = $derived(
		sliderMaxCents !== undefined && sliderMaxCents < data.priceBounds.max
			? String(
					Math.ceil(
						catalogMinorToDisplayMajor(
							sliderMaxCents,
							data.displayCurrency,
							data.catalogBaseCurrency,
							data.usdToMmk
						)
					)
				)
			: ''
	);

	const pageTitle = $derived(
		data.filters.q
			? m.search_results_for({ query: data.filters.q })
			: data.filters.category
				? (data.rootCategories.find((c) => c.slug === data.filters.category)?.name ?? m.search_category())
				: data.filters.lineage
					? LINEAGE_TAG_LABELS[data.filters.lineage as LineageTag]
					: m.common_all_products()
	);

	function pageHref(pageNum: number) {
		const p = new URLSearchParams();
		if (data.filters.q) p.set('q', data.filters.q);
		if (data.filters.lineage) p.set('lineage', data.filters.lineage);
		if (data.filters.category) p.set('category', data.filters.category);
		if (data.filters.min) p.set('min', data.filters.min);
		if (data.filters.max) p.set('max', data.filters.max);
		if (data.filters.rating) p.set('rating', String(data.filters.rating));
		if (data.filters.sort && data.filters.sort !== 'newest') p.set('sort', data.filters.sort);
		p.set('page', String(pageNum));
		return `?${p.toString()}`;
	}

	const searchCrumbs = $derived(crumbs({ label: m.common_search(), href: '/search' }, { label: pageTitle }));

	const searchDescription = $derived(
		data.filters.q
			? m.search_seo_with_query({ query: data.filters.q })
			: m.search_seo_default()
	);

	const searchLd = $derived(
		itemListJsonLd(
			page.url.origin,
			data.cards.slice(0, 12).map((card) => ({
				name: card.product.title,
				url: `/p/${card.product.slug}`
			}))
		)
	);
</script>

<StorefrontSeoHead
	title={`${pageTitle}${m.common_brand_suffix()}`}
	description={searchDescription}
	path="/search"
	jsonLd={searchLd}
/>

<StorefrontPageShell uxsRoute="/search" breadcrumbs={searchCrumbs}>
	<div class="c-container grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
		<aside class="c-card h-fit space-y-4 p-4 lg:sticky lg:top-4">
			<h2 class="text-sm font-bold text-ink">{m.search_filter_results()}</h2>
			<form class="space-y-3" method="get">
				<input type="hidden" name="q" value={data.filters.q ?? ''} />
				<label class="block text-xs font-medium text-ink-muted">
					{m.search_category()}
					<HoverSelect
						name="category"
						class="mt-1"
						placeholder={m.search_all_categories()}
						bind:value={category}
						options={data.rootCategories.map((c) => ({ value: c.slug, label: c.name }))}
					/>
				</label>
				<label class="block text-xs font-medium text-ink-muted">
					{m.search_lineage_tag()}
					<HoverSelect
						name="lineage"
						class="mt-1"
						placeholder={m.search_any_tag()}
						bind:value={lineage}
						options={Object.entries(LINEAGE_TAG_LABELS).map(([tag, label]) => ({ value: tag, label }))}
					/>
				</label>
				<div class="block text-xs font-medium text-ink-muted">
					<span id="search-price-label">{m.search_price_range()}</span>
					<div class="mt-2" aria-labelledby="search-price-label">
						<PriceRangeSlider
							systemMinCents={data.priceBounds.min}
							systemMaxCents={data.priceBounds.max}
							displayCurrency={data.displayCurrency}
							catalogBaseCurrency={data.catalogBaseCurrency}
							usdToMmk={data.usdToMmk}
							bind:valueMinCents={sliderMinCents}
							bind:valueMaxCents={sliderMaxCents}
						/>
					</div>
					<input type="hidden" name="min" value={hiddenMin} />
					<input type="hidden" name="max" value={hiddenMax} />
				</div>
				<label class="block text-xs font-medium text-ink-muted">
					{m.search_min_rating()}
					<HoverSelect
						name="rating"
						class="mt-1"
						placeholder={m.search_any()}
						bind:value={rating}
						options={[4, 3, 2].map((r) => ({ value: String(r), label: m.search_stars_plus({ rating: r }) }))}
					/>
				</label>
				<label class="block text-xs font-medium text-ink-muted">
					{m.search_sort()}
					<HoverSelect name="sort" class="mt-1" bind:value={sort} options={sortOptions} />
				</label>
				<button class="c-btn-primary c-touch w-full" type="submit">{m.search_apply_filters()}</button>
				<a href="/search" class="c-btn-secondary c-touch block w-full text-center">{m.search_clear_filters()}</a>
			</form>
		</aside>

		<section class="min-w-0">
			<h1 class="text-2xl font-bold text-ink">
				{pageTitle}
				<span class="text-base font-normal text-ink-muted">{m.common_results_count({ count: data.total })}</span>
			</h1>
			{#if data.filters.lineage}
				<p class="mt-2 max-w-2xl text-sm text-ink-muted">
					{LINEAGE_TAG_DESCRIPTIONS[data.filters.lineage as LineageTag]}
				</p>
			{/if}
			<div class="mt-6 grid min-h-[12rem] grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
				{#each data.cards as card (card.product.slug)}
					<ProductCard {...card} />
				{:else}
					<div class="col-span-full">
						<StorefrontEmptyState
							title={m.search_empty_title()}
							description={m.search_empty_desc()}
							primaryHref="/search"
							primaryLabel={m.common_browse_all()}
							secondaryHref="/"
							secondaryLabel={m.common_back_home()}
						/>
					</div>
				{/each}
			</div>
			{#if data.total > data.pageSize}
				{@const pages = Math.ceil(data.total / data.pageSize)}
				<nav class="mt-8 flex flex-wrap justify-center gap-2" aria-label="Pagination">
					{#each Array(pages) as _, i (i)}
						{@const pageNum = i + 1}
						<a
							class="c-btn-secondary c-btn-sm c-touch {data.page === pageNum ? '!border-brand !text-brand' : ''}"
							href={pageHref(pageNum)}
							aria-current={data.page === pageNum ? 'page' : undefined}
						>
							{pageNum}
						</a>
					{/each}
				</nav>
			{/if}
		</section>
	</div>
</StorefrontPageShell>