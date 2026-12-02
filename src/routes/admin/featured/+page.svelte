<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminSoftUndoButton from '#lib/components/admin/AdminSoftUndoButton.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import { LINEAGE_NAV } from '#lib/domain/lineage.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let orderedIds = $state<number[]>([...data.selectedIds]);
	let addId = $state('');

	function addProduct() {
		const id = Number(addId);
		if (!id || orderedIds.includes(id)) return;
		orderedIds = [...orderedIds, id];
		addId = '';
	}

	function removeId(id: number) {
		orderedIds = orderedIds.filter((x) => x !== id);
	}

	function move(id: number, dir: -1 | 1) {
		const i = orderedIds.indexOf(id);
		if (i < 0) return;
		const j = i + dir;
		if (j < 0 || j >= orderedIds.length) return;
		priorOrder = [...orderedIds];
		const next = [...orderedIds];
		[next[i], next[j]] = [next[j], next[i]];
		orderedIds = next;
	}

	const productById = $derived(new Map(data.products.map((p) => [p.id, p])));
	const q = $derived(page.url.searchParams.get('q') ?? '');
	const collections = $derived(
		filterAdminRows(data.collections, q, (c) => [c.slug, c.title].join(' '))
	);
	let priorOrder = $state<number[]>([...data.selectedIds]);
</script>

<AdminFilterBar placeholder="Search collections…" />

<div class="mb-4 flex flex-wrap gap-2 text-sm">
	<span class="c-badge">{data.collections.length} collections</span>
	<span class="c-badge">{orderedIds.length} home picks</span>
</div>

<AdminIfCan permission="featured:save">
<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">Home featured picks</h2>
	<p class="mt-1 text-xs text-ink-muted">
		Controls the storefront “Featured picks” row. Falls back to top-rated products when empty.
	</p>
	<form id="adm-featured-home" method="post" action="?/saveHomeFeatured" class="mt-4 space-y-4">
		<label class="block text-xs font-medium text-ink-muted">
			Section title
			<input class="c-input mt-1 max-w-md" name="title" value={data.home.title} />
		</label>
		<HoverSelect
			name="lineage"
			placeholder="Optional lineage filter (display only)"
			value={data.home.lineageTag ?? ''}
			options={[{ value: '', label: 'Any lineage' }, ...LINEAGE_NAV.map((l) => ({ value: l.tag, label: l.label }))]}
		/>

		<div class="flex flex-wrap items-end gap-2">
			<HoverSelect
				class="max-w-md"
				bind:value={addId}
				placeholder="Add product…"
				options={data.products
					.filter((p) => p.status === 'active')
					.map((p) => ({ value: String(p.id), label: p.title }))}
			/>
			<button type="button" class="c-btn-secondary c-btn-sm" onclick={addProduct}>Add to list</button>
		</div>

		<ul class="space-y-2 text-sm">
			{#each orderedIds as id (id)}
				{@const p = productById.get(id)}
				<li class="c-card flex flex-wrap items-center justify-between gap-2 px-3 py-2">
					<span>{p?.title ?? `Product #${id}`}</span>
					<div class="flex gap-1">
						<button type="button" class="c-btn-ghost c-btn-sm" onclick={() => move(id, -1)}>↑</button>
						<button type="button" class="c-btn-ghost c-btn-sm" onclick={() => move(id, 1)}>↓</button>
						<button type="button" class="c-btn-ghost c-btn-sm text-red-700" onclick={() => removeId(id)}>Remove</button>
					</div>
					<input type="hidden" name="productIds" value={id} />
				</li>
			{:else}
				<li>
					<AdminEmptyQueue
						title="No featured picks"
						message="Storefront uses top-rated fallback until you add products."
					/>
				</li>
			{/each}
		</ul>

		<AdminSoftUndoButton
			label="Save order"
			onsubmit={() => (document.getElementById('adm-featured-home') as HTMLFormElement | null)?.requestSubmit()}
		>
			Save home featured
		</AdminSoftUndoButton>
		<button
			type="button"
			class="c-btn-ghost c-btn-sm ml-2 text-ink-muted"
			onclick={() => (orderedIds = [...priorOrder])}
		>
			Undo order changes
		</button>
	</form>
	<AdminStickySaveBar formId="adm-featured-home" label="Save home featured" />
</section>

<section class="c-card mt-8 p-5">
	<h2 class="text-sm font-bold text-ink">New collection</h2>
	<form method="post" action="?/createCollection" class="mt-4 flex flex-wrap gap-3">
		<input class="c-input" name="slug" placeholder="slug" required />
		<input class="c-input" name="title" placeholder="Title" required />
		<button class="c-btn-secondary c-btn-sm" type="submit">Create</button>
	</form>
</section>
</AdminIfCan>

<section class="c-card mt-8 overflow-x-auto">
	<h2 class="border-b border-border px-4 py-3 text-sm font-bold text-ink">All collections</h2>
	<table class="c-table text-sm">
		<thead>
			<tr>
				<th>Slug</th>
				<th>Title</th>
				<th>Lineage</th>
			</tr>
		</thead>
		<tbody>
			{#each collections as c (c.id)}
				<tr>
					<td class="font-mono text-xs">{c.slug}</td>
					<td>{c.title}</td>
					<td class="text-xs capitalize">{c.lineageTag ?? '—'}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>