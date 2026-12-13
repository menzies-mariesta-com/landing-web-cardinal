<script lang="ts">
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import type { ProductRatingHistogram } from '#lib/domain/product-pdp.ts';
	import * as m from '#lib/paraglide/messages.js';

	let {
		avgRating,
		reviewCount,
		histogram
	}: {
		avgRating: number;
		reviewCount: number;
		histogram: ProductRatingHistogram;
	} = $props();

	const stars = [5, 4, 3, 2, 1] as const;
	const total = $derived(stars.reduce((sum, s) => sum + histogram[s], 0));

	function pct(star: (typeof stars)[number]) {
		if (total === 0) return 0;
		return Math.round((histogram[star] / total) * 100);
	}
</script>

<aside class="space-y-4 lg:sticky lg:top-4 lg:self-start">
	<div class="text-center lg:text-left">
		<p class="text-4xl font-normal text-ink">{avgRating.toFixed(1)}</p>
		<div class="mt-1 flex justify-center lg:justify-start">
			<StarRating value={avgRating} size="md" />
		</div>
		<p class="mt-1 text-sm text-ink-muted">{m.product_ratings({ count: reviewCount })}</p>
	</div>
	{#if total > 0}
		<div class="space-y-1.5 text-sm">
			{#each stars as star (star)}
				<div class="flex items-center gap-2">
					<span class="w-10 shrink-0 text-ink-muted">{star} {m.product_review_star_short()}</span>
					<div class="h-2 min-w-0 flex-1 overflow-hidden rounded-sm bg-surface-muted">
						<div
							class="h-full bg-brand"
							style={`width: ${pct(star)}%`}
							role="presentation"
						></div>
					</div>
					<span class="w-10 shrink-0 text-right text-xs text-ink-muted">{pct(star)}%</span>
				</div>
			{/each}
		</div>
	{/if}
</aside>