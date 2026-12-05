<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="c-container space-y-10 py-8">
	<InnovationUxMarkers theme="compare-matrix" />
	<h1 class="text-2xl font-bold text-ink">Compare</h1>
	{#if !data.preferencesEnabled}
		<p class="text-sm text-ink-muted">
			Compare uses preference cookies. Accept all cookies in the banner to add items here.
		</p>
	{:else if data.items.length === 0}
		<p class="text-sm text-ink-muted">No items yet. Use “Compare” on a product page (up to 4).</p>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.items as card (card.product.slug)}
				<ProductCard {...card} />
			{/each}
		</div>
	{/if}

	{#if data.recentCards.length > 0}
		<section>
			<h2 class="text-lg font-bold text-ink">Recently viewed</h2>
			<div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{#each data.recentCards as card (card.product.slug)}
					<ProductCard {...card} />
				{/each}
			</div>
		</section>
	{/if}
</div>