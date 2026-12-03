<script lang="ts">
	export type CategoryTile = {
		slug: string;
		name: string;
		imageUrl: string;
		description?: string | null;
	};

	let { categories, title = 'Categories' }: { categories: CategoryTile[]; title?: string } = $props();

	const loop = $derived([...categories, ...categories]);
</script>

<section class="border-y border-border bg-surface py-5" aria-labelledby="category-marquee-title">
	<div class="c-container mb-4 flex flex-wrap items-baseline justify-between gap-2">
		<h2 id="category-marquee-title" class="text-sm font-bold tracking-wide text-ink uppercase">{title}</h2>
		<a class="inline-flex min-h-11 items-center text-xs text-brand no-underline hover:underline" href="/search"
			>Browse all</a
		>
	</div>
	<div class="marquee-mask overflow-hidden">
		<ul class="marquee-track flex w-max gap-6 px-4 md:gap-8 md:px-0">
			{#each loop as cat, i (`${cat.slug}-${i}`)}
				<li>
					<a
						class="group flex w-20 shrink-0 flex-col items-center gap-2 no-underline sm:w-24 min-h-11"
						href={`/c/${cat.slug}`}
					>
						<span
							class="relative block size-16 overflow-hidden rounded-full border-2 border-border bg-surface-muted shadow-sm transition group-hover:border-brand sm:size-20"
						>
							<img
								src={cat.imageUrl}
								alt=""
								width="80"
								height="80"
								class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
								loading="lazy"
							/>
						</span>
						<span class="max-w-[5.5rem] text-center text-xs font-semibold text-ink group-hover:text-brand sm:max-w-[6.5rem] sm:text-sm">
							{cat.name}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.marquee-track {
		animation: marquee-scroll 48s linear infinite;
	}
	.marquee-mask:hover .marquee-track {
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