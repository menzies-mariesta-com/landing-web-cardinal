<script lang="ts">
	import CategoryMegaMenuNode from './CategoryMegaMenuNode.svelte';
	import { categoryHref, type CategoryNavNode } from '#lib/domain/category-tree.ts';

	let { node, depth }: { node: CategoryNavNode; depth: number } = $props();

	const indent = $derived(depth === 0 ? '' : depth === 1 ? 'pl-3' : 'pl-6');
</script>

<a
	class="block py-1 text-sm no-underline hover:text-brand {depth === 0
		? 'font-semibold text-ink'
		: `text-ink-muted ${indent}`}"
	href={categoryHref(node)}
>
	{node.name}
</a>
{#if node.children.length}
	<ul class="mt-0.5 space-y-0.5">
		{#each node.children as child (child.id)}
			<li>
				<CategoryMegaMenuNode node={child} depth={depth + 1} />
			</li>
		{/each}
	</ul>
{/if}