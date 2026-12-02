<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminBulkRowCheckbox from '#lib/components/admin/AdminBulkRowCheckbox.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import MediaUploadField from '#lib/components/admin/MediaUploadField.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import { publicUrlForKey } from '#lib/media/urls.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	let imageCategoryId = $state(String(data.categories.find((c) => !c.parentId)?.id ?? ''));
	const imageCategoryIdNum = $derived(Number(imageCategoryId));

	async function saveCategoryImage(key: string) {
		const body = new FormData();
		body.set('categoryId', imageCategoryId);
		body.set('storageKey', key);
		await fetch('?/setImage', { method: 'POST', body });
		location.reload();
	}

	const roots = $derived(data.categories.filter((c) => !c.parentId));
	const children = $derived(data.categories.filter((c) => c.parentId));
	const q = $derived(page.url.searchParams.get('q') ?? '');
	const categories = $derived(
		filterAdminRows(data.categories, q, (c) => [c.name, c.slug, c.path].join(' '))
	);
	let selected = $state(new Set<string>());

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}
</script>

<AdminFilterBar placeholder="Search categories…" />

<div class="mb-4 flex flex-wrap gap-2 text-sm">
	<span class="c-badge">{data.categories.length} categories</span>
	<span class="c-badge">{roots.length} top-level</span>
	<span class="c-badge">{children.length} nested</span>
</div>

<AdminIfCan permission="categories:save">
<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">New category</h2>
	<form id="adm-category-new" method="post" action="?/save" class="mt-4 grid gap-3 sm:grid-cols-2">
		<input class="c-input" name="name" placeholder="Display name" required />
		<input class="c-input" name="slug" placeholder="url-slug" required />
		<HoverSelect
			name="parentId"
			class="sm:col-span-2"
			placeholder="No parent (top-level)"
			options={roots.map((c) => ({ value: String(c.id), label: c.name }))}
		/>
		<textarea class="c-input sm:col-span-2" name="description" placeholder="Short description" rows="2"></textarea>
		<textarea class="c-input sm:col-span-2" name="sizeGuide" placeholder="Size guide (plain text)" rows="3"></textarea>
		<button class="c-btn-primary c-btn-sm sm:col-span-2 sm:w-fit" type="submit">Save category</button>
	</form>
	<AdminStickySaveBar formId="adm-category-new" label="Save category" />
</section>
</AdminIfCan>

{#if roots.length}
	<AdminIfCan permission="categories:save">
	<section class="c-card mt-8 space-y-3 p-5">
		<h2 class="text-sm font-bold text-ink">Category placeholder (home marquee)</h2>
		<p class="text-xs text-ink-muted">Shown in the scrolling categories row on the storefront home page.</p>
		<HoverSelect
			class="max-w-sm"
			bind:value={imageCategoryId}
			options={roots.map((c) => ({ value: String(c.id), label: c.name }))}
		/>
		{#each data.categories.filter((c) => c.id === imageCategoryIdNum) as cat (cat.id)}
			{#if cat.imageKey}
				<img src={publicUrlForKey(cat.imageKey)} alt="" class="h-24 w-32 rounded-sm object-cover" />
			{/if}
		{/each}
		<MediaUploadField
			label="Upload image"
			scope="category"
			categoryId={imageCategoryIdNum}
			onuploaded={async ({ key }) => saveCategoryImage(key)}
		/>
	</section>
	</AdminIfCan>
{/if}

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Hierarchy</h2>
	{#if categories.length === 0}
		<AdminEmptyQueue title="No categories" message="Create your first category above." />
	{:else}
	<AdminBulkListToolbar ids={categories.map((c) => c.id)} {selected} onselectedchange={(n) => (selected = n)} label="categories" />
	<AdminResponsiveTable>
		{#snippet children()}
		<table class="c-table">
			<thead>
				<tr>
					<th class="w-8"></th>
					<th>Name</th>
					<th>Slug</th>
					<th>Path</th>
					<th>Parent</th>
					<th>Size guide</th>
				</tr>
			</thead>
			<tbody>
				{#each categories as c (c.id)}
					<tr>
						<td>
							<AdminBulkRowCheckbox id={c.id} checked={selected.has(String(c.id))} onchange={onRowSelect} />
						</td>
						<td class="font-medium">{c.name}</td>
						<td class="font-mono text-xs">{c.slug}</td>
						<td class="text-xs text-ink-muted">{c.path}</td>
						<td class="text-xs">{c.parentId ? `ID ${c.parentId}` : '—'}</td>
						<td class="text-xs">
							<AdminIfCan permission="categories:save">
								<form method="post" action="?/saveSizeGuide" class="flex flex-col gap-1">
									<input type="hidden" name="categoryId" value={c.id} />
									<textarea class="c-input min-w-[12rem] text-xs" name="sizeGuide" rows="2">{c.sizeGuide ?? ''}</textarea>
									<button type="submit" class="c-btn-ghost c-btn-sm w-fit text-xs">Save guide</button>
								</form>
							</AdminIfCan>
							{#if !c.sizeGuide}
								<span class="text-ink-muted">—</span>
							{/if}
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="5" class="py-6 text-center text-ink-muted">No categories yet.</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{/snippet}
	</AdminResponsiveTable>
	{/if}
</section>