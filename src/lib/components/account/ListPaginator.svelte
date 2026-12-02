<script lang="ts">
	let {
		page,
		pageSize,
		total,
		basePath,
		pageParam = 'page'
	}: {
		page: number;
		pageSize: number;
		total: number;
		/** Path without query, e.g. /account/orders */
		basePath: string;
		pageParam?: string;
	} = $props();

	const totalPages = $derived(Math.max(1, Math.ceil(total / pageSize)));
	const hasPrev = $derived(page > 1);
	const hasNext = $derived(page < totalPages);

	function hrefFor(p: number) {
		const u = new URL(basePath, 'http://local');
		if (p > 1) u.searchParams.set(pageParam, String(p));
		else u.searchParams.delete(pageParam);
		return `${u.pathname}${u.search}`;
	}
</script>

{#if total > pageSize}
	<nav
		class="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm"
		aria-label="Pagination"
		data-uxa-feature="pagination"
	>
		<p class="text-ink-muted">
			Page {page} of {totalPages}
			<span class="sr-only">({total} items)</span>
		</p>
		<div class="flex gap-2">
			{#if hasPrev}
				<a class="c-btn-secondary c-btn-sm no-underline" href={hrefFor(page - 1)} rel="prev">Previous</a>
			{:else}
				<span class="c-btn-secondary c-btn-sm pointer-events-none opacity-40" aria-disabled="true">Previous</span>
			{/if}
			{#if hasNext}
				<a class="c-btn-secondary c-btn-sm no-underline" href={hrefFor(page + 1)} rel="next">Next</a>
			{:else}
				<span class="c-btn-secondary c-btn-sm pointer-events-none opacity-40" aria-disabled="true">Next</span>
			{/if}
		</div>
	</nav>
{/if}