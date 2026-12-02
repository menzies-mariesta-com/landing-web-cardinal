<script lang="ts">
	let {
		variant = 'product-grid'
	}: {
		variant?: 'product-grid' | 'split' | 'article' | 'checkout' | 'cart' | 'success';
	} = $props();
</script>

<div class="c-container py-8 animate-pulse" aria-busy="true" aria-label="Loading page content">
	<div class="mb-4 h-4 w-48 rounded bg-surface-muted"></div>
	<div class="mb-6 h-8 w-64 max-w-full rounded bg-surface-muted"></div>

	{#if variant === 'product-grid' || variant === 'split'}
		<div class="grid gap-8 lg:grid-cols-[260px_1fr]">
			<div class="c-card hidden h-80 space-y-3 p-4 lg:block">
				{#each Array(5) as _, i (i)}
					<div class="h-8 rounded bg-surface-muted"></div>
				{/each}
			</div>
			<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{#each Array(6) as _, i (i)}
					<div class="c-card overflow-hidden">
						<div class="aspect-square bg-surface-muted"></div>
						<div class="space-y-2 p-3">
							<div class="h-3 w-16 rounded bg-surface-muted"></div>
							<div class="h-4 w-full rounded bg-surface-muted"></div>
							<div class="h-5 w-20 rounded bg-surface-muted"></div>
						</div>
					</div>
				{/each}
			</div>
		</div>
	{:else if variant === 'checkout'}
		<div class="grid max-w-5xl gap-8 lg:grid-cols-2">
			<div class="c-card space-y-4 p-6">
				{#each Array(8) as _, i (i)}
					<div class="h-10 rounded bg-surface-muted"></div>
				{/each}
			</div>
			<div class="c-card h-64 p-6">
				<div class="h-full rounded bg-surface-muted"></div>
			</div>
		</div>
	{:else if variant === 'cart'}
		<div class="c-card divide-y divide-border">
			{#each Array(3) as _, i (i)}
				<div class="flex gap-4 p-4">
					<div class="h-16 w-16 shrink-0 rounded bg-surface-muted"></div>
					<div class="min-w-0 flex-1 space-y-2">
						<div class="h-4 w-3/4 rounded bg-surface-muted"></div>
						<div class="h-3 w-24 rounded bg-surface-muted"></div>
					</div>
				</div>
			{/each}
		</div>
	{:else if variant === 'success'}
		<div class="mx-auto max-w-lg space-y-4 text-center">
			<div class="mx-auto h-10 w-64 rounded bg-surface-muted"></div>
			<div class="mx-auto h-4 w-full max-w-sm rounded bg-surface-muted"></div>
			<div class="flex justify-center gap-3 pt-4">
				<div class="h-10 w-36 rounded bg-surface-muted"></div>
				<div class="h-10 w-36 rounded bg-surface-muted"></div>
			</div>
		</div>
	{:else}
		<div class="max-w-2xl space-y-3">
			{#each Array(4) as _, i (i)}
				<div class="h-4 rounded bg-surface-muted" style:width="{90 - i * 12}%"></div>
			{/each}
		</div>
	{/if}
</div>