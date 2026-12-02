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
	import AdminSoftUndoButton from '#lib/components/admin/AdminSoftUndoButton.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import BulkMediaUploadField from '#lib/components/admin/BulkMediaUploadField.svelte';
	import MediaUploadField from '#lib/components/admin/MediaUploadField.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { publicUrlForKey } from '#lib/media/urls.ts';
	import { LINEAGE_NAV, LINEAGE_TAG_LABELS } from '#lib/domain/lineage.ts';
	import type { LineageTag } from '#lib/domain/enums.ts';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();

	const active = $derived(data.products.filter((p) => p.status === 'active').length);
	const draft = $derived(data.products.filter((p) => p.status === 'draft').length);

	let mediaProductId = $state(String(data.products[0]?.id ?? ''));
	const mediaProductIdNum = $derived(Number(mediaProductId));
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

	function postMedia(action: string, fields: Record<string, string>) {
		const form = document.createElement('form');
		form.method = 'POST';
		form.action = `?/${action}`;
		for (const [k, v] of Object.entries(fields)) {
			const input = document.createElement('input');
			input.type = 'hidden';
			input.name = k;
			input.value = v;
			form.appendChild(input);
		}
		document.body.appendChild(form);
		form.submit();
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
<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">Add product</h2>
	<p class="mt-1 text-xs text-ink-muted">Creates a single variant with SKU, price, and opening stock.</p>
	<form id="adm-product-create" method="post" action="?/create" class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
		<input class="c-input" name="title" placeholder="Title" required />
		<input class="c-input" name="slug" placeholder="slug" required />
		<HoverSelect
			name="categoryId"
			required
			placeholder="Category…"
			options={data.categories.map((c) => ({
				value: String(c.id),
				label: `${c.parentId ? '— ' : ''}${c.name}`
			}))}
		/>
		<HoverSelect
			name="lineage"
			value="relic"
			options={LINEAGE_NAV.map((l) => ({ value: l.tag, label: l.label }))}
		/>
		<input class="c-input" name="sku" placeholder="SKU" required />
		<input class="c-input" name="price" type="number" step="0.01" min="0" placeholder="Price (USD)" required />
		<input class="c-input" name="stock" type="number" min="0" placeholder="Opening stock" />
		<textarea class="c-input sm:col-span-2 lg:col-span-3" name="description" placeholder="Description" rows="3"
		></textarea>
		<button class="c-btn-primary c-btn-sm sm:col-span-2 lg:col-span-3 lg:w-fit" type="submit">Create product</button>
	</form>
	<AdminStickySaveBar formId="adm-product-create" label="Create product" />
</section>
</AdminIfCan>

{#if data.products.length}
	<AdminIfCan permission="products:create">
	<section class="c-card mt-8 space-y-4 p-5">
		<h2 class="text-sm font-bold text-ink">Product media</h2>
		<p class="text-xs text-ink-muted">
			Profile (round thumbnail on PDP), cover (hero in gallery), and gallery items (images or video for the carousel).
		</p>
		<label class="block text-xs font-medium text-ink-muted">
			Product
			<HoverSelect
				class="mt-1 max-w-md"
				bind:value={mediaProductId}
				options={data.products.map((p) => ({ value: String(p.id), label: p.title }))}
			/>
		</label>
		<div class="grid gap-4 sm:grid-cols-3">
			<MediaUploadField
				label="Profile image"
				accept="image/jpeg,image/png,image/webp"
				scope="product"
				productId={mediaProductIdNum}
				onuploaded={async ({ key }) => postMedia('setProfile', { productId: mediaProductId, storageKey: key })}
			/>
			<MediaUploadField
				label="Cover image"
				accept="image/jpeg,image/png,image/webp"
				scope="product"
				productId={mediaProductIdNum}
				onuploaded={async ({ key }) => postMedia('setCover', { productId: mediaProductId, storageKey: key })}
			/>
			<MediaUploadField
				label="Gallery item"
				scope="product"
				productId={mediaProductIdNum}
				onuploaded={async ({ key, contentType }) =>
					postMedia('addGallery', {
						productId: mediaProductId,
						storageKey: key,
						contentType
					})}
			/>
			<BulkMediaUploadField
				label="Bulk gallery upload"
				scope="product"
				productId={mediaProductIdNum}
				onuploaded={async ({ items }) => {
					const f = document.createElement('form');
					f.method = 'POST';
					f.action = '?/addGalleryBulk';
					const pid = document.createElement('input');
					pid.type = 'hidden';
					pid.name = 'productId';
					pid.value = mediaProductId;
					f.appendChild(pid);
					for (const item of items) {
						const k = document.createElement('input');
						k.type = 'hidden';
						k.name = 'storageKey';
						k.value = item.key;
						f.appendChild(k);
						const t = document.createElement('input');
						t.type = 'hidden';
						t.name = 'contentType';
						t.value = item.contentType;
						f.appendChild(t);
					}
					document.body.appendChild(f);
					f.submit();
				}}
			/>
		</div>
		<ul class="flex flex-wrap gap-3 text-xs">
			{#each data.gallery.filter((g) => g.productId === mediaProductIdNum) as g (g.id)}
				<li class="c-card p-2">
					{#if g.mediaType === 'video'}
						<span class="font-mono">video · {g.storageKey.slice(-8)}</span>
					{:else}
						<img src={publicUrlForKey(g.storageKey)} alt="" class="h-14 w-14 object-cover" />
					{/if}
					<form method="post" action="?/removeGallery" class="mt-1">
						<input type="hidden" name="imageId" value={g.id} />
						<button class="c-btn-secondary c-btn-sm" type="submit">Remove</button>
					</form>
				</li>
			{/each}
		</ul>
		<AdminSoftUndoButton
			label="Discard gallery reorder"
			onsubmit={() => location.reload()}
		/>
	</section>
	</AdminIfCan>
{/if}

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
						<td class="text-right">{#if v}<Price cents={v.priceCents} />{:else}—{/if}</td>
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