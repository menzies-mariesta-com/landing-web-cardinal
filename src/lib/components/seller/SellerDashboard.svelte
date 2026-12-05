<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import { navigating } from '$app/state';
	import {
		buildSellerActionMetrics,
		sellerEmptyStateNextStep,
		sellerHealthScore,
		type SellerActionMetric
	} from '#lib/domain/seller-dashboard.ts';

	let {
		stats,
		payouts,
		permissions,
		shopQuery = ''
	}: {
		stats: {
			products: number;
			openOrders: number;
			lowStockSkus: number;
			openDisputes: number;
			pendingModeration: number;
		};
		payouts: { ledgerReachable: boolean; pendingCents: number };
		permissions: { canExport: boolean; canViewPayouts: boolean };
		shopQuery?: string;
	} = $props();

	const loading = $derived(Boolean(navigating.to));

	const metrics = $derived(
		buildSellerActionMetrics({ stats, payouts, permissions })
	);
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerEmptyStateNextStep(stats));

	function toneClass(tone: SellerActionMetric['tone']) {
		if (tone === 'urgent') return 'border-rose-300 bg-rose-50';
		if (tone === 'attention') return 'border-amber-300 bg-amber-50';
		return 'border-border bg-surface';
	}
</script>

<div class="space-y-6" aria-busy={loading}>
	<InnovationUxMarkers theme="seller-analytics" />
	<header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-xl font-bold text-ink">Dashboard</h1>
			<p class="text-sm text-ink-muted">{health.summary}</p>
		</div>
		<div class="flex flex-wrap gap-2">
			{#if permissions.canExport}
				<form method="post" action="/seller?/exportCsv{shopQuery}">
					<button type="submit" class="c-btn-secondary c-btn-sm min-h-11 px-4">Export CSV</button>
				</form>
			{/if}
			<a class="c-btn-primary c-btn-sm min-h-11 px-4" href="/seller/products">Add product</a>
		</div>
	</header>

	{#if !payouts.ledgerReachable}
		<div class="rounded-md border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
			Payout data is temporarily unavailable. Orders and catalog still work; balances will refresh when the
			ledger reconnects.
		</div>
	{/if}

	{#if loading}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
			{#each Array(6) as _, i (i)}
				<div class="c-card h-28 animate-pulse bg-surface-muted"></div>
			{/each}
		</div>
	{:else}
		<div class="c-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<p class="text-xs font-semibold uppercase tracking-wide text-ink-muted">Shop health</p>
				<p class="text-4xl font-bold tabular-nums text-ink">{health.score}</p>
			</div>
			<div class="h-3 flex-1 max-w-xs overflow-hidden rounded-full bg-surface-muted">
				<div
					class="h-full rounded-full bg-brand transition-all duration-500"
					style={`width: ${health.score}%`}
				></div>
			</div>
		</div>

		{#if empty}
			<section class="c-card border-dashed p-8 text-center">
				<h2 class="text-lg font-bold text-ink">{empty.title}</h2>
				<p class="mt-2 text-sm text-ink-muted">{empty.body}</p>
				<a class="c-btn-primary mt-6 inline-flex min-h-11 px-6" href={empty.ctaHref}>{empty.ctaLabel}</a>
			</section>
		{/if}

		<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
			{#each metrics as m (m.id)}
				<li>
					<a
						class="c-card block min-h-[5.5rem] border p-4 no-underline transition hover:shadow-md {toneClass(m.tone)}"
						href={m.href}
					>
						<p class="text-xs text-ink-muted">{m.label}</p>
						<p class="text-2xl font-bold tabular-nums text-ink">{m.value}</p>
						<p class="mt-1 text-xs text-ink-muted">{m.hint}</p>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</div>