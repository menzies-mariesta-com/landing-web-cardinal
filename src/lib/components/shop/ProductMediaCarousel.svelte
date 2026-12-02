<script lang="ts">
	export type MediaSlide = {
		id: number | string;
		url: string;
		mediaType: 'image' | 'video';
		alt?: string | null;
	};

	let {
		slides,
		title
	}: {
		slides: MediaSlide[];
		title: string;
	} = $props();

	let index = $state(0);
	const active = $derived(slides[index] ?? slides[0]);

	function prev() {
		if (slides.length < 2) return;
		index = (index - 1 + slides.length) % slides.length;
	}
	function next() {
		if (slides.length < 2) return;
		index = (index + 1) % slides.length;
	}
	function go(i: number) {
		index = i;
	}
</script>

<div class="space-y-3">
	<div class="relative aspect-square overflow-hidden rounded-sm border border-border bg-surface">
		{#if active}
			{#if active.mediaType === 'video'}
				<video
					class="h-full w-full bg-black object-contain"
					src={active.url}
					controls
					playsinline
					preload="metadata"
					aria-label={`${title} video`}
				>
					<track kind="captions" />
				</video>
			{:else}
				<img
					src={active.url}
					alt={active.alt ?? title}
					class="h-full w-full object-contain p-4"
					loading={index === 0 ? 'eager' : 'lazy'}
					fetchpriority={index === 0 ? 'high' : 'auto'}
					data-lcp-candidate={index === 0 ? 'true' : undefined}
					data-prf-feature={index === 0 ? 'img-enhanced' : 'lazy-below'}
					onerror={(e) => {
						const img = e.currentTarget as HTMLImageElement;
						img.onerror = null;
						img.src = '/placeholder-product.webp';
					}}
				/>
			{/if}
		{:else}
			<div class="flex h-full items-center justify-center text-sm text-ink-muted">No media yet</div>
		{/if}
		{#if slides.length > 1}
			<div class="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-2">
				<button
					type="button"
					class="c-btn-secondary c-btn-sm pointer-events-auto !min-h-9 !px-3 shadow"
					aria-label="Previous"
					onclick={prev}
				>
					‹
				</button>
				<button
					type="button"
					class="c-btn-secondary c-btn-sm pointer-events-auto !min-h-9 !px-3 shadow"
					aria-label="Next"
					onclick={next}
				>
					›
				</button>
			</div>
		{/if}
	</div>
	{#if slides.length > 1}
		<div class="flex gap-2 overflow-x-auto pb-1">
			{#each slides as slide, i (slide.id)}
				<button
					type="button"
					class="relative h-16 w-16 shrink-0 overflow-hidden border p-0 {i === index
						? 'border-brand ring-1 ring-brand'
						: 'border-border'}"
					aria-label={`Show item ${i + 1}`}
					onclick={() => go(i)}
				>
					{#if slide.mediaType === 'video'}
						<span
							class="absolute inset-0 flex items-center justify-center bg-black/70 text-xs font-bold text-white"
							>▶</span
						>
					{:else}
						<img src={slide.url} alt="" class="h-full w-full object-cover" />
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>