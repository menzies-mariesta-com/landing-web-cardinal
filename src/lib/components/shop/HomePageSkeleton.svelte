<div class="animate-pulse space-y-10 py-10" role="status" aria-label="Loading storefront home">
	<div class="c-container grid gap-8 md:grid-cols-[auto_1fr]">
		<div class="mx-auto h-28 w-28 rounded-full bg-surface-muted md:mx-0"></div>
		<div class="space-y-3">
			<div class="h-3 w-32 rounded bg-surface-muted"></div>
			<div class="h-8 w-64 max-w-full rounded bg-surface-muted"></div>
			<div class="h-4 w-full max-w-xl rounded bg-surface-muted"></div>
			<div class="flex gap-2">
				<div class="h-10 w-28 rounded bg-surface-muted"></div>
				<div class="h-10 w-24 rounded bg-surface-muted"></div>
			</div>
		</div>
	</div>
	<div class="c-container grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each Array(4) as _, i (i)}
			<div class="h-64 rounded-sm bg-surface-muted"></div>
		{/each}
	</div>
</div>