<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminBulkRowCheckbox from '#lib/components/admin/AdminBulkRowCheckbox.svelte';
	import AdminConfirmMoneyForm from '#lib/components/admin/AdminConfirmMoneyForm.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const returns = $derived(
		filterAdminRows(data.returns, q, (r) => [String(r.id), r.reason, r.status, String(r.orderId)].join(' '))
	);
	const pending = $derived(returns.filter((r) => r.status === 'requested').length);
	let selected = $state(new Set<string>());

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}
</script>

<AdminFilterBar placeholder="Search returns…" />

<div class="mb-4 text-sm">
	<span class="c-badge">{returns.length} shown</span>
	<span class="c-badge ml-2">{pending} awaiting action</span>
</div>

{#if returns.length === 0}
	<AdminEmptyQueue title="No return requests" href="/admin/orders" linkLabel="View orders" />
{:else}
	<AdminBulkListToolbar ids={returns.map((r) => r.id)} {selected} onselectedchange={(n) => (selected = n)} label="returns">
		{#snippet actions({ selected: picked })}
			{#each [...picked] as id (id)}
				<span class="c-badge">#{id}</span>
			{/each}
		{/snippet}
	</AdminBulkListToolbar>

	<AdminResponsiveTable>
		{#snippet children()}
			<table class="c-table">
				<thead>
					<tr>
						<th class="w-8"></th>
						<th>Request</th>
						<th>Order</th>
						<th>Customer</th>
						<th>Reason</th>
						<th>Requested</th>
						<th>Status</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each returns as row (row.id)}
						<tr>
							<td>
								<AdminBulkRowCheckbox id={row.id} checked={selected.has(String(row.id))} onchange={onRowSelect} />
							</td>
							<td class="font-mono text-xs">#{row.id}</td>
							<td>
								{#if row.order}
									<a class="font-mono text-brand no-underline hover:underline" href={`/admin/orders/${row.orderId}`}>
										{row.order.orderNumber}
									</a>
								{:else}
									#{row.orderId}
								{/if}
							</td>
							<td class="max-w-[8rem] truncate font-mono text-xs">{row.userId}</td>
							<td class="max-w-xs text-sm">{row.reason}</td>
							<td class="whitespace-nowrap"><AdminDateTime value={row.createdAt} /></td>
							<td><span class="c-badge capitalize">{row.status}</span></td>
							<td class="space-x-1 whitespace-nowrap">
								{#if row.status === 'requested'}
									<AdminIfCan permission="returns:approve">
										<AdminConfirmMoneyForm message="Approve this return and release refund workflow?">
											<form class="inline" method="post" action="?/approve">
												<input type="hidden" name="id" value={row.id} />
												<button class="c-btn-primary c-btn-sm" type="submit">Approve</button>
											</form>
										</AdminConfirmMoneyForm>
									</AdminIfCan>
									<AdminIfCan permission="returns:reject">
										<form class="inline" method="post" action="?/reject">
											<input type="hidden" name="id" value={row.id} />
											<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Reject</button>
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