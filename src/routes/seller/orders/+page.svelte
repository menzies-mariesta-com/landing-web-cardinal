<script lang="ts">
	import { enhance } from '$app/forms';
	import { navigating } from '$app/state';
	import Price from '#lib/components/ui/Price.svelte';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerOrdersMetrics,
		sellerHealthScore,
		sellerOrdersEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);

	let selected = $state(new Set<number>());
	let undoToast = $state<number[] | null>(null);
	let conflictBanner = $state<string | null>(null); // conflict banner slot for autosave flows on detail routes

	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerOrdersMetrics(data.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerOrdersEmptyState(data.stats));

	function hrefWithShop(path: string) {
		return `${path}${data.shopQuery}`;
	}

	function toggle(id: number) {
		const n = new Set(selected);
		if (n.has(id)) n.delete(id);
		else n.add(id);
		selected = n;
	}

	$effect(() => {
		if (form?.undoBatch && form.batchIds) undoToast = form.batchIds as number[];
		if (form && 'conflict' in form && form.conflict) conflictBanner = String(form.message ?? 'Conflict');
		if (form?.exportCsv && form.filename) {
			const blob = new Blob([String(form.exportCsv)], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = String(form.filename);
			a.click();
			URL.revokeObjectURL(url);
		}
	});
</script>

<SellerUxShell
	title="Orders"
	subtitle={health.summary}
	healthLabel="Fulfillment health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	conflictMessage={conflictBanner}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="View products"
	mobilePrimaryHref={hrefWithShop('/seller/products')}
>
	{#snippet children()}
		{#if data.permissions.canShip && selected.size > 0}
			<form method="post" action="?/batchProcessing" class="c-card flex flex-wrap items-center gap-2 p-3">
				{#each [...selected] as id (id)}
					<input type="hidden" name="fulfillmentId" value={id} />
				{/each}
				<span class="text-sm">{selected.size} selected</span>
				<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Mark processing</button>
			</form>
		{/if}
		<div id="orders-table" class="c-card overflow-x-auto">
			<table class="c-table w-full">
				<thead>
					<tr>
						{#if data.permissions.canShip}
							<th class="w-10"></th>
						{/if}
						<th>Order</th>
						<th>Status</th>
						<th class="text-right">Subtotal</th>
					</tr>
				</thead>
				<tbody>
					{#each data.fulfillments as row (row.id)}
						<tr
							id={row.status === 'placed'
								? 'orders-open'
								: row.status === 'processing'
									? 'orders-processing'
									: 'orders-shipped'}
						>
							{#if data.permissions.canShip}
								<td>
									{#if row.status === 'placed'}
										<input
											type="checkbox"
											checked={selected.has(row.id)}
											onchange={() => toggle(row.id)}
											aria-label="Select order"
										/>
									{/if}
								</td>
							{/if}
							<td>
								<a class="font-medium text-brand no-underline" href={hrefWithShop(`/seller/orders/${row.id}`)}
									>#{row.orderId}</a
								>
							</td>
							<td>{row.status}</td>
							<td class="text-right">
								<Price cents={row.subtotalCents} catalogBase={row.currency === 'USD' ? 'USD' : 'MMK'} />
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/snippet}
</SellerUxShell>

{#if undoToast}
	<div class="fixed bottom-24 left-4 right-4 z-40 flex justify-between gap-3 rounded-md bg-ink px-4 py-3 text-sm text-surface sm:bottom-6 sm:right-6 sm:left-auto sm:max-w-md">
		<span>Marked {undoToast.length} as processing</span>
		<form
			method="post"
			action="?/undoBatch"
			use:enhance={() => {
				return async () => {
					undoToast = null;
				};
			}}
		>
			{#each undoToast as id (id)}
				<input type="hidden" name="fulfillmentId" value={id} />
			{/each}
			<button type="submit" class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}