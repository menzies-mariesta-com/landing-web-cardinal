<script lang="ts">
	import { navigating } from '$app/state';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerOrderDetailMetrics,
		sellerHealthScore,
		sellerOrderDetailEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerOrderDetailMetrics(data.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerOrderDetailEmptyState(data.lines.length));
	let conflictBanner = $state<string | null>(null);

	$effect(() => {
		if (form && 'conflict' in form && form.conflict) conflictBanner = String(form.message);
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
	title="Order #{data.order.orderNumber}"
	subtitle={health.summary}
	healthLabel="Shipment health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	conflictMessage={conflictBanner}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="Ship all"
	mobilePrimaryHref="#ship-form"
>
	{#snippet children()}
		<a class="text-sm text-brand no-underline" href={`/seller/orders${data.shopQuery}`}>← Orders</a>
		<p class="text-sm text-ink-muted">Fulfillment: {data.fulfillment.status}</p>
		<form id="ship-form" method="post" action="?/ship" class="c-card mt-4 space-y-4 p-5">
			<table class="c-table text-sm">
				<thead>
					<tr>
						<th>Ship qty</th>
						<th>Item</th>
						<th class="text-right">Ordered</th>
						<th class="text-right">Remaining</th>
					</tr>
				</thead>
				<tbody>
					{#each data.lines as line (line.id)}
						{@const remaining = line.qty - line.shippedQty}
						<tr>
							<td>
								{#if remaining > 0}
									<input
										class="c-input w-16 py-1"
										type="number"
										name="ship_qty_{line.id}"
										min="0"
										max={remaining}
										value={remaining}
									/>
								{:else}—{/if}
							</td>
							<td>{line.titleSnapshot}</td>
							<td class="text-right">{line.qty}</td>
							<td class="text-right">{remaining}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<div class="flex flex-wrap gap-2">
				<input
					class="c-input min-h-11"
					name="carrier"
					placeholder="Carrier"
					required
					onchange={(e) => {
						const fd = new FormData();
						fd.set('carrier', e.currentTarget.value);
						fd.set('updatedAt', data.syncedAt);
						void fetch('?/autosaveCarrier', { method: 'POST', body: fd });
					}}
				/>
				<input class="c-input min-h-11" name="tracking" placeholder="Tracking number" required />
				<button class="c-btn-primary c-btn-sm min-h-11" type="submit">Ship lines</button>
			</div>
		</form>
		<form method="post" action="?/batchSelectMaxQty" class="mt-2">
			<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Select all remaining</button>
		</form>
	{/snippet}
</SellerUxShell>