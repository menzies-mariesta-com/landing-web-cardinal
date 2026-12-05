<script lang="ts">
	import { navigating } from '$app/state';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerDisputesMetrics,
		sellerHealthScore,
		sellerDisputesEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerDisputesMetrics(data.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerDisputesEmptyState(data.stats));

	let selected = $state(new Set<number>());
	let undoToast = $state<number[] | null>(null);
	let conflictBanner = $state<string | null>(null);

	function draftReply(reply: string | null | undefined) {
		if (!reply?.startsWith('__draft__:')) return reply ?? '';
		return reply.slice('__draft__:'.length);
	}

	$effect(() => {
		if (form?.undoBatch && form.batchIds) undoToast = form.batchIds as number[];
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
	title="Disputes"
	subtitle={health.summary}
	healthLabel="Trust health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	conflictMessage={conflictBanner}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="Orders"
	mobilePrimaryHref={`/seller/orders${data.shopQuery}`}
>
	{#snippet children()}
		{#if data.permissions.canReply && selected.size > 0}
			<form method="post" action="?/batchAcknowledge" class="c-card flex flex-wrap gap-2 p-3">
				{#each [...selected] as id (id)}
					<input type="hidden" name="disputeId" value={id} />
				{/each}
				<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Mark replied ({selected.size})</button>
			</form>
		{/if}
		<ul id="disputes-list" class="space-y-4">
			{#each data.disputes as d (d.id)}
				<li class="c-card p-5" id={d.status === 'open' ? 'disputes-open' : undefined}>
					{#if data.permissions.canReply && d.status === 'open'}
						<input
							type="checkbox"
							class="mr-2"
							checked={selected.has(d.id)}
							onchange={() => {
								const n = new Set(selected);
								if (n.has(d.id)) n.delete(d.id);
								else n.add(d.id);
								selected = n;
							}}
						/>
					{/if}
					<p class="font-medium text-ink">{d.subject}</p>
					<p class="mt-1 text-xs text-ink-muted">Order #{d.orderId} · {d.status}</p>
					<p class="mt-3 text-sm text-ink">{d.body}</p>
					{#if d.sellerReply && !d.sellerReply.startsWith('__draft__:')}
						<p class="mt-3 rounded-sm bg-surface-muted p-3 text-sm"><strong>Your reply:</strong> {d.sellerReply}</p>
					{:else if data.permissions.canReply}
						<form method="post" action="?/reply" class="mt-4 space-y-2">
							<input type="hidden" name="disputeId" value={d.id} />
							<textarea
								class="c-input min-h-20 w-full"
								name="reply"
								required
								value={draftReply(d.sellerReply)}
								onchange={(e) => {
									const fd = new FormData();
									fd.set('disputeId', String(d.id));
									fd.set('reply', e.currentTarget.value);
									fd.set('updatedAt', d.createdAt.toISOString());
									void fetch('?/autosaveDraft', { method: 'POST', body: fd });
								}}
							></textarea>
							<button class="c-btn-primary c-btn-sm min-h-11" type="submit">Send reply</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/snippet}
</SellerUxShell>

{#if undoToast}
	<div class="fixed bottom-24 right-4 z-40 flex gap-2 rounded-md bg-ink px-4 py-3 text-sm text-surface">
		<span>Batch updated</span>
		<form method="post" action="?/undoBatch">
			{#each undoToast as id (id)}
				<input type="hidden" name="disputeId" value={id} />
			{/each}
			<button class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}