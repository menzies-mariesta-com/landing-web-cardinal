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
	import Price from '#lib/components/ui/Price.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const orders = $derived(
		filterAdminRows(data.orders, q, (o) =>
			[o.orderNumber, o.guestEmail ?? '', o.status, o.paymentStatus].join(' ')
		)
	);

	let selected = $state(new Set<string>());

	function onBulkSelect(next: Set<string>) {
		selected = next;
	}

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}
</script>

<AdminFilterBar placeholder="Search orders…" />

<div class="mb-4 flex flex-wrap items-center gap-2 text-sm">
	<AdminIfCan permission="orders:view">
		<AdminExportCsvLink href="/admin/orders/export" />
	</AdminIfCan>
</div>

<div class="mb-4 flex flex-wrap gap-2 text-sm">
	{#each data.countsByStatus as row (row.status)}
		<span class="c-badge capitalize">{row.status}: {row.count}</span>
	{/each}
</div>

{#if orders.length === 0}
	<AdminEmptyQueue
		title="No orders match"
		message="Try clearing filters or wait for new checkouts."
		href="/admin/products"
		linkLabel="Manage catalog"
	/>
{:else}
	<AdminBulkListToolbar ids={orders.map((o) => o.id)} {selected} onselectedchange={onBulkSelect} label="orders">
		{#snippet actions({ selected: picked })}
			{#each [...picked] as id (id)}
				<a class="c-btn-secondary c-btn-sm no-underline" href={`/admin/orders/${id}`}>Open #{id}</a>
			{/each}
		{/snippet}
	</AdminBulkListToolbar>

	<AdminResponsiveTable>
		{#snippet children()}
			<table class="c-table" data-bus-check="admin-sla">
				<thead>
					<tr>
						<th class="w-8"></th>
						<th>Order</th>
						<th>Customer</th>
						<th>Placed</th>
						<th>Status</th>
						<th>Payment</th>
						<th>Method</th>
						<th class="text-right">Total</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each orders as o (o.id)}
						<tr>
							<td>
								<AdminBulkRowCheckbox id={o.id} checked={selected.has(String(o.id))} onchange={onRowSelect} />
							</td>
							<td>
								<a class="font-mono font-medium text-brand no-underline hover:underline" href={`/admin/orders/${o.id}`}>
									{o.orderNumber}
								</a>
							</td>
							<td class="max-w-[12rem] truncate text-xs text-ink-muted">{o.guestEmail ?? o.userId ?? '—'}</td>
							<td class="whitespace-nowrap"><AdminDateTime value={o.placedAt} /></td>
							<td><span class="c-badge capitalize">{o.status}</span></td>
							<td class="text-xs capitalize">{o.paymentStatus.replace('_', ' ')}</td>
							<td class="text-xs uppercase">{o.paymentMethod}</td>
							<td class="text-right font-medium"><Price cents={o.totalCents} /></td>
							<td>
								<AdminIfCan anyOf={['orders:print_receipt', 'orders:print_invoice']}>
									<AdminPrintPreviewLink href={`/admin/orders/${o.id}/print`} label="Print" />
								</AdminIfCan>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/snippet}
	</AdminResponsiveTable>
{/if}