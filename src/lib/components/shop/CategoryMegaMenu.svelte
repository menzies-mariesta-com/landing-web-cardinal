<script lang="ts">
	import CategoryMegaMenuNode from '#lib/components/shop/CategoryMegaMenuNode.svelte';
	import type { CategoryNavNode } from '#lib/domain/category-tree.ts';

	let { tree }: { tree: CategoryNavNode[] } = $props();
</script>

<div class="grid gap-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
	{#each tree as root (root.id)}
		<div class="border-b border-border px-3 py-2 last:border-0 sm:border-r sm:border-b-0">
			<CategoryMegaMenuNode node={root} depth={0} />
		</div>
	{:else}
		<p class="px-3 py-2 text-sm text-ink-muted">No categories yet.</p>
	{/each}
</div>