<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminAuditTrailLink from '#lib/components/admin/AdminAuditTrailLink.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminExportCsvLink from '#lib/components/admin/AdminExportCsvLink.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const entries = $derived(
		filterAdminRows(data.entries, q, (row) =>
			[row.action, row.resource, row.actorEmail ?? '', JSON.stringify(row.detail ?? '')].join(' ')
		)
	);

	const exportHref = $derived(
		`/admin/audit?${new URLSearchParams({ ...(q ? { q } : {}), format: 'csv' }).toString()}`
	);
</script>

<AdminAuditTrailLink />

<AdminFilterBar placeholder="Search audit events…" />

<div class="mb-4 flex flex-wrap gap-2 text-sm">
	<span class="c-badge">{data.stats.total} events logged</span>
	<span class="c-badge">{entries.length} on this page</span>
	<AdminExportCsvLink href={exportHref} label="Download page CSV" />
</div>

{#if entries.length === 0}
	<AdminEmptyQueue title="No audit events match" href="/admin" linkLabel="Back to dashboard" />
{:else}
	<AdminResponsiveTable>
		{#snippet children()}
			<table class="c-table text-sm">
				<thead>
					<tr>
						<th>When</th>
						<th>Actor</th>
						<th>Action</th>
						<th>Resource</th>
						<th>Detail</th>
					</tr>
				</thead>
				<tbody>
					{#each entries as row (row.id)}
						<tr>
							<td class="whitespace-nowrap"><AdminDateTime value={row.createdAt} /></td>
							<td class="text-xs">
								{#if row.actorEmail}
									<span class="font-medium">{row.actorName ?? 'Staff'}</span>
									<span class="block font-mono text-ink-muted">{row.actorEmail}</span>
								{:else}
									<span class="text-ink-muted">system</span>
								{/if}
							</td>
							<td class="font-mono text-xs">{row.action}</td>
							<td class="font-mono text-xs">
								{row.resource}{#if row.resourceId}<span class="text-ink-muted"> · {row.resourceId}</span>{/if}
							</td>
							<td class="max-w-md truncate font-mono text-[10px] text-ink-muted">
								{row.detail ? JSON.stringify(row.detail) : '—'}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/snippet}
	</AdminResponsiveTable>
{/if}

{#if data.nextBefore}
	<p class="mt-4">
		<a class="text-sm text-brand no-underline hover:underline" href={`/admin/audit?before=${data.nextBefore}`}>
			Older events
		</a>
	</p>
{/if}