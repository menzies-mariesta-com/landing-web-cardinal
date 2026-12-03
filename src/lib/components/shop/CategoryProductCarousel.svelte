<script lang="ts">
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import type { ComponentProps } from 'svelte';

	type Card = ComponentProps<typeof ProductCard>;

	export type CategoryLine = {
		slug: string;
		name: string;
	};

	let {
		title,
		description = null,
		categoryHref,
		lines = [],
		cards,
		seeMoreLabel
	}: {
		title: string;
		description?: string | null;
		categoryHref: string;
		lines?: CategoryLine[];
		cards: Card[];
		seeMoreLabel: string;
	} = $props();

	let track = $state<HTMLElement | null>(null);

	function scrollByDir(dir: -1 | 1) {
		if (!track) return;
		const step = Math.max(160, Math.floor(track.clientWidth * 0.85));
		track.scrollBy({ left: dir * step, behavior: 'smooth' });
	}
</script>

<section class="space-y-3" aria-labelledby={`cat-row-${title}`}>
	<div class="flex flex-wrap items-end justify-between gap-2">
		<div class="min-w-0 space-y-1">
			<h2 id={`cat-row-${title}`} class="text-lg font-bold text-ink md:text-xl">{title}</h2>
			{#if description?.trim()}
				<p class="max-w-2xl text-sm text-ink-muted line-clamp-2">{description}</p>
			{/if}
			{#if lines.length}
				<ul class="flex flex-wrap gap-1.5 pt-1" aria-label="Product lines">
					{#each lines as line (line.slug)}
						<li>
							<a
								class="c-badge min-h-8 inline-flex items-center text-xs no-underline hover:border-brand"
								href={`/c/${line.slug}`}
							>
								{line.name}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
		<div class="flex shrink-0 items-center gap-1">
			<button
				type="button"
				class="c-btn-ghost c-btn-sm hidden min-h-9 min-w-9 sm:inline-flex"
				aria-label="Scroll products left"
				onclick={() => scrollByDir(-1)}
			>
				‹
			</button>
			<button
				type="button"
				class="c-btn-ghost c-btn-sm hidden min-h-9 min-w-9 sm:inline-flex"
				aria-label="Scroll products right"
				onclick={() => scrollByDir(1)}
			>
				›
			</button>
			<a
				class="inline-flex min-h-9 items-center text-sm font-medium text-brand no-underline hover:underline"
				href={categoryHref}
			>
				{seeMoreLabel}
			</a>
		</div>
	</div>
	{#if cards.length}
		<div
			bind:this={track}
			class="carousel-track -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scroll-smooth sm:gap-3"
		>
			{#each cards as card (card.product.slug)}
				<div class="carousel-card shrink-0">
					<ProductCard {...card} />
				</div>
			{/each}
		</div>
	{/if}
</section>

<style>
	.carousel-track {
		scroll-snap-type: x mandatory;
		scrollbar-width: thin;
	}
	.carousel-card {
		width: 8.75rem;
		scroll-snap-align: start;
	}
	@media (min-width: 640px) {
		.carousel-card {
			width: 10rem;
		}
	}
	@media (min-width: 1024px) {
		.carousel-card {
			width: 10.5rem;
		}
	}
</style>