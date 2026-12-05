<script lang="ts">
	import { navigating } from '$app/state';
	import Price from '#lib/components/ui/Price.svelte';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerPayoutsMetrics,
		sellerHealthScore,
		sellerPayoutsEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerPayoutsMetrics(data.stats, data.payouts.ledgerReachable));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerPayoutsEmptyState(data.stats));

	$effect(() => {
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
	title="Payouts"
	subtitle={health.summary}
	healthLabel="Payout health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="Orders"
	mobilePrimaryHref={`/seller/orders${data.shopQuery}`}
>
	{#snippet children()}
		<div id="payout-ledger" class="c-card overflow-x-auto">
			<table class="c-table w-full">
				<thead>
					<tr><th>Date</th><th>Note</th><th class="text-right">Amount</th></tr>
				</thead>
				<tbody>
					{#each data.entries as entry (entry.id)}
						<tr>
							<td>{new Date(entry.createdAt).toLocaleDateString()}</td>
							<td>{entry.note ?? '—'}</td>
							<td class="text-right">
								<Price cents={entry.amountCents} catalogBase={entry.currency === 'USD' ? 'USD' : 'MMK'} />
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/snippet}
</SellerUxShell>