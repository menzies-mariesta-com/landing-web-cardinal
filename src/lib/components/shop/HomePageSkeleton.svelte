<div class="animate-pulse space-y-10 py-6" role="status" aria-label="Loading storefront home">
	<div class="px-3 sm:px-5">
		<div
			class="mx-auto aspect-[21/9] max-h-[min(56vw,70vh)] max-w-[1600px] rounded-lg bg-surface-muted shadow sm:max-h-none"
		></div>
	</div>
	<div class="c-container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each Array(4) as _, i (i)}
			<div class="h-64 rounded-sm bg-surface-muted"></div>
		{/each}
	</div>
</div>