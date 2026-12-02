<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	const result = $derived(
		form as { imported?: number; message?: string; createdKey?: string } | null | undefined
	);
	const q = $derived(page.url.searchParams.get('q') ?? '');
	const apiKeys = $derived(filterAdminRows(data.apiKeys, q, (k) => [k.name, k.keyPrefix].join(' ')));
</script>

<AdminFilterBar placeholder="Filter API keys…" />

<div class="grid max-w-3xl gap-6 lg:grid-cols-2">
	<AdminIfCan permission="import:run">
	<section class="c-card p-5">
		<h2 class="text-sm font-bold text-ink">Upload file</h2>
		<form id="adm-import-csv" method="post" action="?/import" enctype="multipart/form-data" class="mt-4 space-y-4">
			<input
				class="c-input file:mr-4 file:rounded-sm file:border-0 file:bg-brand file:px-3 file:py-1.5 file:text-sm file:text-white"
				type="file"
				name="file"
				accept=".csv,text/csv"
				required
			/>
			<button class="c-btn-primary w-full sm:w-auto" type="submit">Import products</button>
		</form>
		<AdminStickySaveBar formId="adm-import-csv" label="Run import" />
		{#if result?.imported != null}
			<p class="mt-4 text-sm text-emerald-800">Imported {result.imported} rows.</p>
		{/if}
		{#if result?.message}
			<p class="mt-2 text-sm text-red-600">{result.message}</p>
		{/if}
	</section>
	</AdminIfCan>

	<AdminIfCan permission="import:manage_keys">
	<section class="c-card p-5 text-sm">
		<h2 class="text-sm font-bold text-ink">API keys</h2>
		<p class="mt-1 text-ink-muted">
			<code class="rounded bg-surface-muted px-1">POST /api/import/catalog</code> with
			<code class="rounded bg-surface-muted px-1">Authorization: Bearer &lt;key&gt;</code> and CSV body. Requires
			<code class="rounded bg-surface-muted px-1">import:run</code> on the key creator&apos;s staff groups.
		</p>
		<form method="post" action="?/createApiKey" class="mt-4 flex flex-wrap gap-2">
			<input class="c-input" name="name" placeholder="Key label" required />
			<button class="c-btn-secondary c-btn-sm" type="submit">Create key</button>
		</form>
		{#if result?.createdKey}
			<p class="mt-3 text-xs font-medium text-ink">Copy now — shown once:</p>
			<input class="c-input mt-1 font-mono text-xs" readonly value={result.createdKey} />
		{/if}
		{#if apiKeys.length === 0}
			<AdminEmptyQueue title="No API keys" message="Create a key to run catalog import over the API." />
		{:else}
		<AdminResponsiveTable>
			{#snippet children()}
			<table class="c-table mt-4 text-xs">
				<thead>
					<tr>
						<th>Name</th>
						<th>Prefix</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each apiKeys as key (key.id)}
						<tr>
							<td>{key.name}</td>
							<td class="font-mono text-ink-muted">{key.keyPrefix}…</td>
							<td>
								<form method="post" action="?/revokeApiKey">
									<input type="hidden" name="id" value={key.id} />
									<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Revoke</button>
								</form>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
			{/snippet}
		</AdminResponsiveTable>
		{/if}
	</section>
	</AdminIfCan>

	<section class="c-card p-5 text-sm">
		<h2 class="text-sm font-bold text-ink">CSV format</h2>
		<p class="mt-2 text-ink-muted">
			One product per row. Headers are case-sensitive. <code class="rounded bg-surface-muted px-1">lineage_tag</code>
			must be <code class="rounded bg-surface-muted px-1">relic</code>,
			<code class="rounded bg-surface-muted px-1">archive</code>, or
			<code class="rounded bg-surface-muted px-1">genesis</code> (not a category slug).
		</p>
		<table class="c-table mt-4 text-xs">
			<thead>
				<tr>
					<th>Column</th>
					<th>Required</th>
				</tr>
			</thead>
			<tbody>
				{#each data.columns as col (col.name)}
					<tr>
						<td class="font-mono">{col.name}</td>
						<td>{col.required ? 'Yes' : 'No'}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
</div>