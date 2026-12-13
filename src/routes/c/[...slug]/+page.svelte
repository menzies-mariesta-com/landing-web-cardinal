<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import StorefrontEmptyState from '#lib/components/shop/StorefrontEmptyState.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { itemListJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/category.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data }: PageProps = $props();

	const categoryCrumbs = $derived(
		crumbs({ label: m.common_shop(), href: '/search' }, { label: data.category.name })
	);

	const categoryLd = $derived(
		itemListJsonLd(
			page.url.origin,
			data.cards.slice(0, 12).map((card) => ({
				name: card.product.title,
				url: `/p/${card.product.slug}`
			}))
		)
	);
	const categoryDescription = $derived(
		data.category.description?.trim() || m.category_browse_desc({ name: data.category.name })
	);
</script>

<StorefrontSeoHead
	title={`${data.category.name}${m.common_brand_suffix()}`}
	description={categoryDescription}
	path={page.url.pathname}
	jsonLd={categoryLd}
/>

<StorefrontPageShell uxsRoute="/c/[...slug]" breadcrumbs={categoryCrumbs}>
	<InnovationUxMarkers theme="category-storytelling" />
	<div class="c-container space-y-6 py-8">
		<h1 class="text-2xl font-bold text-ink">{data.category.name}</h1>
		{#if data.category.description}
			<p class="max-w-2xl text-ink-muted">{data.category.description}</p>
		{/if}
		{#if data.childLines.length}
			<ul class="flex flex-wrap gap-2" aria-label={m.search_category()}>
				{#each data.childLines as line (line.slug)}
					<li>
						<a
							class="c-badge min-h-9 inline-flex items-center no-underline hover:border-brand"
							href={`/c/${line.path}`}
						>
							{line.name}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
		{#if data.category.sizeGuide?.trim()}
			<div class="c-card max-w-2xl space-y-2 p-4 text-sm">
				<h2 class="font-bold text-ink">{m.category_size_guide()}</h2>
				<p class="whitespace-pre-wrap text-ink-muted">{data.category.sizeGuide}</p>
			</div>
		{/if}
		<div class="grid min-h-[12rem] grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
			{#each data.cards as card (card.product.slug)}
				<ProductCard {...card} />
			{:else}
				<div class="col-span-full">
					<StorefrontEmptyState
						title={m.category_empty_title()}
						description={m.category_empty_desc()}
						primaryHref="/search"
						primaryLabel={m.common_browse_all_products()}
						secondaryHref="/"
						secondaryLabel={m.common_home()}
					/>
				</div>
			{/each}
		</div>
	</div>
</StorefrontPageShell>