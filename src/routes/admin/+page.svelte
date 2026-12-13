<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { panelJob } from '#lib/domain/admin-permissions.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const job = $derived(panelJob((page.data.adminPermissions ?? []) as string[]));

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const recentOrders = $derived(
		filterAdminRows(data.recentOrders, q, (o) => [o.orderNumber, o.status].join(' '))
	);
	const lowStock = $derived(
		filterAdminRows(data.lowStock, q, (row) => [row.title, row.sku].join(' '))
	);

	let selectedQueues = $state(new Set<string>());

	function queueIds(): string[] {
		const ids: string[] = [];
		if (data.stats.pendingOrders > 0) ids.push('orders');
		if (data.stats.pendingReviews > 0) ids.push('reviews');
		if (data.stats.lowStock > 0) ids.push('products');
		return ids;
	}
</script>

<AdminFilterBar placeholder="Filter dashboard tables…" />

{#if job === 'admin' && data.sellerCount === 0}
	<p class="mb-4 text-sm text-ink-muted">
		No seller is assigned.
		<a class="text-brand underline" href="/admin/team">Invite a seller</a>
		to change products, stock, and orders.
	</p>
{/if}

<section>
	<AdminBulkListToolbar
		ids={queueIds()}
		selected={selectedQueues}
		onselectedchange={(next) => (selectedQueues = next)}
		label="queues"
	>
		{#snippet actions({ selected: picked })}
			{#if picked.has('orders')}
				<a class="c-btn-secondary c-btn-sm no-underline" href="/admin/orders">Open orders queue</a>
			{/if}
			{#if picked.has('reviews')}
				<a class="c-btn-secondary c-btn-sm no-underline" href="/admin/reviews">Open reviews queue</a>
			{/if}
			{#if picked.has('products')}
				<a class="c-btn-secondary c-btn-sm no-underline" href="/admin/products">Open low stock</a>
			{/if}
		{/snippet}
	</AdminBulkListToolbar>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<div class="c-card p-4">
			<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Gross revenue</p>
			<p class="mt-1 text-2xl font-bold text-brand"><Price cents={data.stats.revenue} /></p>
			<p class="mt-1 text-xs text-ink-muted">Excludes cancelled orders</p>
		</div>
		<div class="c-card p-4">
			<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Pending confirmation</p>
			<p class="mt-1 text-2xl font-bold text-ink">{data.stats.pendingOrders}</p>
			<a href="/admin/orders" class="mt-1 inline-block text-xs text-brand no-underline hover:underline">View orders</a>
		</div>
		<div class="c-card p-4">
			<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Reviews queue</p>
			<p class="mt-1 text-2xl font-bold text-ink">{data.stats.pendingReviews}</p>
			<a href="/admin/reviews" class="mt-1 inline-block text-xs text-brand no-underline hover:underline">
				{job === 'admin' ? 'View reviews' : 'Moderate'}
			</a>
		</div>
		<div class="c-card p-4">
			<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Low stock SKUs</p>
			<p class="mt-1 text-2xl font-bold text-ink">{data.stats.lowStock}</p>
			<a href="/admin/products" class="mt-1 inline-block text-xs text-brand no-underline hover:underline">
				{job === 'admin' ? 'View products' : 'Adjust inventory'}
			</a>
		</div>
	</div>
</section>

<section class="mt-8 grid gap-6 lg:grid-cols-2">
	<div>
		<div class="flex items-center justify-between gap-2">
			<h2 class="text-sm font-bold text-ink">Recent orders</h2>
			<a href="/admin/orders" class="text-xs text-brand no-underline hover:underline">All orders</a>
		</div>
		{#if recentOrders.length === 0}
			<div class="mt-3">
				<AdminEmptyQueue
					title="No recent orders"
					message="New checkouts will appear here."
					href="/admin/orders"
					linkLabel="View all orders"
				/>
			</div>
		{:else}
			<AdminResponsiveTable>
				{#snippet children()}
					<table class="c-table">
						<thead>
							<tr>
								<th>Order</th>
								<th>Placed</th>
								<th>Status</th>
								<th class="text-right">Total</th>
							</tr>
						</thead>
						<tbody>
							{#each recentOrders as o (o.id)}
								<tr>
									<td>
										<a class="font-mono text-brand no-underline hover:underline" href={`/admin/orders/${o.id}`}>
											{o.orderNumber}
										</a>
									</td>
									<td><AdminDateTime value={o.placedAt} /></td>
									<td><span class="c-badge capitalize">{o.status}</span></td>
									<td class="text-right font-medium"><Price cents={o.totalCents} /></td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/snippet}
			</AdminResponsiveTable>
		{/if}
	</div>

	<div>
		<div class="flex items-center justify-between gap-2">
			<h2 class="text-sm font-bold text-ink">Low stock alert</h2>
			<span class="text-xs text-ink-muted">{data.productCount} active products</span>
		</div>
		{#if lowStock.length === 0}
			<div class="mt-3">
				<AdminEmptyQueue title="Stock looks healthy" message="No SKUs are below threshold." href="/admin/products" linkLabel="Browse products" />
			</div>
		{:else}
			<AdminResponsiveTable>
				{#snippet children()}
					<table class="c-table">
						<thead>
							<tr>
								<th>Product</th>
								<th>SKU</th>
								<th class="text-right">On hand</th>
							</tr>
						</thead>
						<tbody>
							{#each lowStock as row (row.sku)}
								<tr>
									<td>
										<a class="no-underline hover:text-brand" href={`/p/${row.slug}`}>{row.title}</a>
									</td>
									<td class="font-mono text-xs">{row.sku}</td>
									<td class="text-right">
										<span class="font-semibold text-red-700">{row.qty}</span>
										<span class="text-xs text-ink-muted"> / thr {row.threshold}</span>
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				{/snippet}
			</AdminResponsiveTable>
		{/if}
	</div>
</section>

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Quick links</h2>
	<div class="mt-3 flex flex-wrap gap-2">
		<a href="/admin/products" class="c-btn-secondary c-btn-sm">Add product</a>
		<a href="/admin/import" class="c-btn-secondary c-btn-sm">Import CSV</a>
		<a href="/admin/promos" class="c-btn-secondary c-btn-sm">New promo</a>
		<a href="/admin/settings" class="c-btn-secondary c-btn-sm">Store settings</a>
	</div>
</section>