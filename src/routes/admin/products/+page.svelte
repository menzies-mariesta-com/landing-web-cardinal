<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminBulkRowCheckbox from '#lib/components/admin/AdminBulkRowCheckbox.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminExportCsvLink from '#lib/components/admin/AdminExportCsvLink.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminPrintPreviewLink from '#lib/components/admin/AdminPrintPreviewLink.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import AdminProductStudio from '#lib/components/admin/AdminProductStudio.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { LINEAGE_NAV, LINEAGE_TAG_LABELS } from '#lib/domain/lineage.ts';
	import type { LineageTag } from '#lib/domain/enums.ts';
	import { parseProductPriceCurrency } from '#lib/domain/currency.ts';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();

	const active = $derived(data.products.filter((p) => p.status === 'active').length);
	const draft = $derived(data.products.filter((p) => p.status === 'draft').length);

	const createdProductId = $derived(
		form?.productId != null && form?.created ? Number(form.productId) : null
	);
	const q = $derived(page.url.searchParams.get('q') ?? '');
	const products = $derived(
		filterAdminRows(data.products, q, (p) => [p.title, p.slug, p.status].join(' '))
	);
	let selected = $state(new Set<string>());

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}

</script>

{#if form?.previewUrl}
	<div class="c-card mb-4 border-brand/30 bg-brand-soft/40 p-4 text-sm">
		<p class="font-medium text-ink">
			Draft preview link (expires <AdminDateTime value={String(form.previewExpiresAt)} />)
		</p>
		<input class="c-input mt-2 font-mono text-xs" readonly value={form.previewUrl} />
	</div>
{/if}

<AdminFilterBar placeholder="Search products…" />

<div class="mb-4 flex flex-wrap items-center gap-3 text-sm">
	<AdminExportCsvLink href="/admin/orders/export" label="Export catalog snapshot (orders CSV template)" />
	<span class="c-badge">{data.products.length} total</span>
	<span class="c-badge">{active} active</span>
	<span class="c-badge">{draft} draft</span>
	<span class="c-badge">{data.variants.length} variants</span>
</div>

<AdminIfCan permission="products:create">
	<AdminProductStudio
		products={data.products}
		gallery={data.gallery}
		categories={data.categories}
		catalogBaseCurrency={data.catalogBaseCurrency}
		{createdProductId}
	/>
</AdminIfCan>

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Catalog</h2>
	{#if products.length === 0}
		<div class="mt-3">
			<AdminEmptyQueue title="No products match" href="/admin/import" linkLabel="Import CSV" />
		</div>
	{:else}
	<AdminBulkListToolbar ids={products.map((p) => p.id)} {selected} onselectedchange={(n) => (selected = n)} label="products">
		{#snippet actions({ selected: picked })}
			{#each [...picked] as id (id)}
				<a class="c-btn-secondary c-btn-sm no-underline" href={`/p/${data.products.find((p) => String(p.id) === id)?.slug}`} target="_blank" rel="noopener">View</a>
			{/each}
		{/snippet}
	</AdminBulkListToolbar>
	<AdminResponsiveTable>
		{#snippet children()}
		<table class="c-table">
			<thead>
				<tr>
					<th class="w-8"></th>
					<th>Product</th>
					<th>Lineage</th>
					<th>Status</th>
					<th>SKU</th>
					<th class="text-right">Price</th>
					<th class="text-right">Stock</th>
					<th>Adjust</th>
				</tr>
			</thead>
			<tbody>
				{#each products as p (p.id)}
					{@const v = data.variants.find((x) => x.productId === p.id)}
					<tr>
						<td>
							<AdminBulkRowCheckbox id={p.id} checked={selected.has(String(p.id))} onchange={onRowSelect} />
						</td>
						<td>
							<a class="font-medium no-underline hover:text-brand" href={`/p/${p.slug}`}>{p.title}</a>
							<p class="font-mono text-xs text-ink-muted">{p.slug}</p>
						</td>
						<td>{LINEAGE_TAG_LABELS[p.lineageTag as LineageTag] ?? p.lineageTag}</td>
						<td>
							<span class="c-badge capitalize">{p.status}</span>
							{#if p.status === 'draft'}
								<form method="post" action="?/createPreviewLink" class="mt-1">
									<input type="hidden" name="productId" value={p.id} />
									<button class="c-btn-ghost c-btn-sm text-brand" type="submit">Preview link</button>
								</form>
							{/if}
						</td>
						<td class="font-mono text-xs">
							{v?.sku ?? '—'}
							{#if v}
								<AdminIfCan permission="products:print_labels">
									<AdminPrintPreviewLink href="/admin/products/print/labels?variants={v.id}" label="Label" />
								</AdminIfCan>
							{/if}
						</td>
						<td class="text-right">
							{#if v}
								<Price cents={v.priceCents} catalogBase={parseProductPriceCurrency(p.priceCurrency)} />
							{:else}
								—
							{/if}
						</td>
						<td class="text-right font-medium">{v?.stockQty ?? '—'}</td>
						<td>
							{#if v}
								<AdminIfCan permission="products:adjust_stock">
								<form method="post" action="?/adjustStock" class="flex items-center gap-1">
									<input type="hidden" name="variantId" value={v.id} />
									<input
										class="c-input w-16 !py-1 text-xs"
										name="delta"
										type="number"
										placeholder="±"
										title="Positive to add, negative to remove"
									/>
									<button class="c-btn-secondary c-btn-sm" type="submit">Apply</button>
								</form>
								</AdminIfCan>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{/snippet}
	</AdminResponsiveTable>
	{/if}
</section>