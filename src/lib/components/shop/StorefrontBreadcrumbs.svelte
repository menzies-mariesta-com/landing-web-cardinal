<script lang="ts">
	import type { StorefrontCrumb } from '#lib/storefront/breadcrumbs.ts';

	let { items }: { items: StorefrontCrumb[] } = $props();
</script>

<nav class="mb-4 text-sm text-ink-muted" aria-label="Breadcrumb">
	<ol class="flex flex-wrap items-center gap-1">
		{#each items as crumb, i (crumb.label + (crumb.href ?? ''))}
			{#if i > 0}
				<li class="select-none text-ink-muted/60" aria-hidden="true">›</li>
			{/if}
			<li>
				{#if crumb.href && i < items.length - 1}
					<a href={crumb.href} class="no-underline hover:text-brand">{crumb.label}</a>
				{:else}
					<span class="text-ink" aria-current={i === items.length - 1 ? 'page' : undefined}>{crumb.label}</span>
				{/if}
			</li>
		{/each}
	</ol>
</nav>