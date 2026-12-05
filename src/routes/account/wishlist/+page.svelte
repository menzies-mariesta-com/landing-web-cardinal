<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import ConfirmDestructiveForm from '#lib/components/account/ConfirmDestructiveForm.svelte';
	import ListPaginator from '#lib/components/account/ListPaginator.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div data-uxa-feature="wishlist-stock">
	<InnovationUxMarkers theme="wishlist-mood-boards" />
	<h2 class="text-lg font-bold text-ink">Your wish list</h2>
	<p class="mt-1 text-sm text-ink-muted">Items you saved for later. Out-of-stock items stay on your list but are marked clearly.</p>
	<ul class="mt-4 space-y-2 text-sm">
		{#each data.items as row (row.item.id)}
			<li class="c-card flex flex-wrap items-center justify-between gap-2 p-3">
				<div>
					<a class="font-medium no-underline hover:text-brand" href={`/p/${row.product.slug}`}>
						{row.product.title}
					</a>
					{#if row.stockQty <= 0}
						<p class="mt-1 text-xs font-medium text-red-700">Out of stock — notify me when back</p>
					{:else if row.stockQty <= 3}
						<p class="mt-1 text-xs text-amber-800">Only {row.stockQty} left in stock</p>
					{:else}
						<p class="mt-1 text-xs text-emerald-800">In stock</p>
					{/if}
				</div>
				<ConfirmDestructiveForm action="?/remove" confirmPhrase="DELETE" submitLabel="Remove">
					{#snippet hidden()}
						<input type="hidden" name="itemId" value={row.item.id} />
					{/snippet}
				</ConfirmDestructiveForm>
			</li>
		{:else}
			<li class="text-ink-muted">No saved items.</li>
		{/each}
	</ul>
	<ListPaginator page={data.page} pageSize={data.pageSize} total={data.totalItems} basePath="/account/wishlist" />
</div>