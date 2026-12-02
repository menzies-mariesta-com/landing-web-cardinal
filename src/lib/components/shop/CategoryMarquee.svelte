<script lang="ts">
	export type CategoryTile = {
		slug: string;
		name: string;
		imageUrl: string;
		description?: string | null;
	};

	let { categories, title = 'Categories' }: { categories: CategoryTile[]; title?: string } = $props();

	const loop = $derived([...categories, ...categories]);
	let paused = $state(false);
</script>

<section class="border-y border-border bg-surface py-4" aria-labelledby="category-marquee-title">
	<div class="c-container mb-3 flex flex-wrap items-baseline justify-between gap-2">
		<h2 id="category-marquee-title" class="text-sm font-bold tracking-wide text-ink uppercase">{title}</h2>
		<button
			type="button"
			class="c-btn-ghost c-btn-sm min-h-11 text-xs"
			aria-pressed={paused}
			onclick={() => (paused = !paused)}
		>
			{paused ? 'Play categories' : 'Pause categories'}
		</button>
		<a class="inline-flex min-h-11 items-center text-xs text-brand no-underline hover:underline" href="/search"
			>Browse all</a
		>
	</div>
	<div class="marquee-mask overflow-hidden">
		<ul class="marquee-track flex w-max gap-4 px-4 md:px-0" class:marquee-paused={paused}>
			{#each loop as cat, i (`${cat.slug}-${i}`)}
				<li>
					<a
						class="group flex w-36 shrink-0 flex-col overflow-hidden rounded-sm border border-border bg-surface no-underline shadow-sm transition hover:border-brand md:w-44 min-h-11"
						href={`/c/${cat.slug}`}
					>
						<div class="relative aspect-[4/3] overflow-hidden bg-brand-soft/30">
							<img
								src={cat.imageUrl}
								alt={cat.name}
								width="176"
								height="132"
								class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
								loading="lazy"
							/>
						</div>
						<div class="px-3 py-2">
							<p class="text-sm font-semibold text-ink group-hover:text-brand">{cat.name}</p>
							{#if cat.description}
								<p class="mt-0.5 line-clamp-2 text-xs text-ink-muted">{cat.description}</p>
							{/if}
						</div>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.marquee-track {
		animation: marquee-scroll 42s linear infinite;
	}
	.marquee-mask:hover .marquee-track,
	.marquee-track.marquee-paused {
		animation-play-state: paused;
	}
	@media (prefers-reduced-motion: reduce) {
		.marquee-track {
			animation: none;
		}
	}
	@keyframes marquee-scroll {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-50%);
		}
	}
</style>