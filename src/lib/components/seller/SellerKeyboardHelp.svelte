<script lang="ts">
	let { open = $bindable(false) }: { open?: boolean } = $props();

	const shortcuts = [
		{ keys: '?', action: 'Toggle this help' },
		{ keys: 'g d', action: 'Go to dashboard' },
		{ keys: 'g p', action: 'Go to products' },
		{ keys: 'g o', action: 'Go to orders' },
		{ keys: 'g y', action: 'Go to payouts' }
	] as const;

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
			const t = e.target as HTMLElement | null;
			if (t?.closest('input, textarea, select, [contenteditable]')) return;
			e.preventDefault();
			open = !open;
		}
		if (open) onKeydown(e);
	}}
/>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center"
		role="dialog"
		aria-modal="true"
		aria-labelledby="seller-kbd-title"
	>
		<div class="c-card max-h-[80dvh] w-full max-w-md overflow-auto p-5 shadow-xl">
			<h2 id="seller-kbd-title" class="text-lg font-bold text-ink">Keyboard shortcuts</h2>
			<ul class="mt-4 space-y-2 text-sm">
				{#each shortcuts as row (row.keys)}
					<li class="flex items-center justify-between gap-3">
						<span class="text-ink-muted">{row.action}</span>
						<kbd class="rounded border border-border bg-surface-muted px-2 py-0.5 font-mono text-xs">{row.keys}</kbd>
					</li>
				{/each}
			</ul>
			<button type="button" class="c-btn-secondary c-btn-sm mt-6 w-full" onclick={() => (open = false)}>
				Close
			</button>
		</div>
	</div>
{/if}