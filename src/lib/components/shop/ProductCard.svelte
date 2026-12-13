<script lang="ts">
	import Price from '#lib/components/ui/Price.svelte';
	import StorefrontImage from '#lib/components/shop/StorefrontImage.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import { isLineageTag, LINEAGE_TAG_LABELS, lineageTooltip } from '#lib/domain/lineage.ts';

	let {
		product,
		minPriceCents,
		priceCurrency,
		imageUrl = '/placeholder-product.webp'
	}: {
		product: { slug: string; title: string; lineageTag: string; avgRating: number; reviewCount: number };
		minPriceCents: number;
		priceCurrency: 'USD' | 'MMK';
		imageUrl?: string;
	} = $props();

	const lineageLabel = $derived(
		isLineageTag(product.lineageTag) ? LINEAGE_TAG_LABELS[product.lineageTag] : product.lineageTag
	);
	const lineageTitle = $derived(
		isLineageTag(product.lineageTag) ? lineageTooltip(product.lineageTag) : 'How this item is sourced'
	);
</script>

<a
	href={`/p/${product.slug}`}
	class="group flex h-full flex-col overflow-hidden rounded-sm border border-border bg-surface no-underline hover:no-underline hover:shadow-sm"
>
	<div class="aspect-square bg-surface-muted p-2 sm:p-2.5">
		<StorefrontImage
			src={imageUrl}
			alt={product.title}
			class="h-full w-full object-contain transition group-hover:scale-[1.02]"
		/>
	</div>
	<div class="flex flex-1 flex-col gap-1 p-2 sm:p-2.5">
		<span
			class="c-badge w-fit px-1.5 py-0 text-[10px] leading-tight sm:text-[11px]"
			title={lineageTitle}
			aria-label={`Lineage: ${lineageLabel}`}>{lineageLabel}</span
		>
		<h3 class="line-clamp-2 text-xs leading-snug text-ink group-hover:text-brand sm:text-[13px]">{product.title}</h3>
		{#if product.reviewCount > 0}
			<div class="flex items-center gap-0.5 text-[10px] text-ink-muted sm:text-xs">
				<StarRating value={product.avgRating} />
				<span>({product.reviewCount})</span>
			</div>
		{/if}
		<p class="mt-auto text-sm font-medium text-ink sm:text-base">
			<Price cents={minPriceCents} catalogBase={priceCurrency} />
		</p>
	</div>
</a>