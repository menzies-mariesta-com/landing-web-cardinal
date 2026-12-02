<script lang="ts">
	import { LINEAGE_NAV, lineageTooltip } from '#lib/domain/lineage.ts';

	import type { CategoryNavNode } from '#lib/domain/category-tree.ts';
	import { categoryHref } from '#lib/domain/category-tree.ts';

	let { categoryTree = [] as CategoryNavNode[] }: { categoryTree?: CategoryNavNode[] } = $props();

	const shopCategories = $derived(categoryTree.slice(0, 8));
</script>

<footer class="mt-auto border-t border-border bg-surface text-sm text-ink-muted" aria-label="Site footer">
	<div class="c-container grid gap-8 py-10 md:grid-cols-4">
		<div>
			<img src="/cardinal-logo.jpeg" alt="" class="mb-3 h-12 w-12 rounded-full object-cover ring-2 ring-brand" />
			<p class="font-semibold text-ink">Cardinal by MARIESTA</p>
			<p class="mt-1">Curated commerce across Tech, Fashion, Cosmetic, Stationary, and more.</p>
		</div>
		<div>
			<p class="mb-2 font-semibold text-ink">Categories</p>
			<ul class="space-y-1">
				<li><a class="no-underline hover:text-brand" href="/search">Browse all</a></li>
				{#each shopCategories as cat (cat.id)}
					<li><a class="no-underline hover:text-brand" href={categoryHref(cat)}>{cat.name}</a></li>
				{/each}
			</ul>
		</div>
		<div>
			<p class="mb-2 font-semibold text-ink">Lineage tags</p>
			<ul class="space-y-1">
				{#each LINEAGE_NAV as line (line.tag)}
					<li>
						<a
							class="no-underline hover:text-brand"
							href={`/search?lineage=${line.tag}`}
							title={lineageTooltip(line.tag)}
						>
							{line.label}
						</a>
					</li>
				{/each}
			</ul>
			<p class="mt-2 text-xs text-ink-muted">Retail, Second, or Self-manufacture — how we source each item.</p>
		</div>
		<div>
			<p class="mb-2 font-semibold text-ink">Help</p>
			<ul class="space-y-1">
				<li><a class="no-underline hover:text-brand" href="/contact">Contact</a></li>
				<li><a class="no-underline hover:text-brand" href="/returns">Returns &amp; warranty</a></li>
				<li><a class="no-underline hover:text-brand" href="/orders/track">Track guest order</a></li>
			</ul>
		</div>
	</div>
	<div class="border-t border-border bg-surface-muted py-4 text-center text-xs">
		© {new Date().getFullYear()} MARIESTA · Cardinal
	</div>
</footer>