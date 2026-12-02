<script lang="ts">
	import Price from '#lib/components/ui/Price.svelte';
	import StorefrontImage from '#lib/components/shop/StorefrontImage.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import { isLineageTag, LINEAGE_TAG_LABELS, lineageTooltip } from '#lib/domain/lineage.ts';

	let {
		product,
		minPriceCents,
		imageUrl = '/placeholder-product.webp'
	}: {
		product: { slug: string; title: string; lineageTag: string; avgRating: number; reviewCount: number };
		minPriceCents: number;
		imageUrl?: string;
	} = $props();

	const lineageLabel = $derived(
		isLineageTag(product.lineageTag) ? LINEAGE_TAG_LABELS[product.lineageTag] : product.lineageTag
	);
	const lineageTitle = $derived(
		isLineageTag(product.lineageTag) ? lineageTooltip(product.lineageTag) : 'How this item is sourced'
	);
</script>

<a href={`/p/${product.slug}`} class="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-surface no-underline hover:no-underline hover:shadow-md">
	<div class="aspect-square min-h-[9rem] bg-surface-muted p-4">
		<StorefrontImage
			src={imageUrl}
			alt={product.title}
			class="h-full w-full object-contain transition group-hover:scale-[1.02]"
		/>
	</div>
	<div class="flex flex-1 flex-col gap-1.5 p-3">
		<span class="c-badge w-fit" title={lineageTitle} aria-label={`Lineage: ${lineageLabel}`}>{lineageLabel}</span>
		<h3 class="line-clamp-2 text-sm text-ink group-hover:text-brand">{product.title}</h3>
		{#if product.reviewCount > 0}
			<div class="flex items-center gap-1 text-xs text-ink-muted">
				<StarRating value={product.avgRating} />
				<span>({product.reviewCount})</span>
			</div>
		{/if}
		<p class="mt-auto text-lg font-medium text-ink">
			<Price cents={minPriceCents} />
		</p>
	</div>
</a>