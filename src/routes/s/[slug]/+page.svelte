<script lang="ts">
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import SellerStorefrontTrust from '#lib/components/shop/SellerStorefrontTrust.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<StorefrontPageShell uxsRoute="/s/[slug]">
	<div class="c-container py-8">
		<header class="mb-8 border-b border-border pb-6">
			<h1 class="text-2xl font-bold text-ink">{data.organization.displayName}</h1>
			{#if data.organization.description}
				<p class="mt-2 max-w-2xl text-sm text-ink-muted">{data.organization.description}</p>
			{/if}
			{#if data.organization.reviewCount > 0}
				<p class="mt-2 text-sm text-ink">
					{data.organization.avgRating.toFixed(1)} ★ ({data.organization.reviewCount} reviews)
				</p>
			{/if}
			<SellerStorefrontTrust trust={data.trust} />
		</header>
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.cards as card (card.product.slug)}
				<ProductCard {...card} />
			{/each}
		</div>
	</div>
</StorefrontPageShell>