<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SellerActionMetric } from '#lib/domain/seller-dashboard.ts';

	let {
		title,
		subtitle,
		healthLabel,
		loading,
		health,
		metrics,
		empty,
		payoutsReachable = true,
		conflictMessage = null,
		shopQuery = '',
		canExport = false,
		exportHref = '',
		mobilePrimaryLabel,
		mobilePrimaryHref,
		skeletonRows = 5,
		children,
		headerActions
	}: {
		title: string;
		subtitle: string;
		healthLabel: string;
		loading: boolean;
		health: { score: number; summary: string };
		metrics: SellerActionMetric[];
		empty: { title: string; body: string; ctaHref: string; ctaLabel: string } | null;
		payoutsReachable?: boolean;
		conflictMessage?: string | null;
		shopQuery?: string;
		canExport?: boolean;
		exportHref?: string;
		mobilePrimaryLabel: string;
		mobilePrimaryHref: string;
		skeletonRows?: number;
		children: Snippet;
		headerActions?: Snippet;
	} = $props();

	function toneClass(tone: SellerActionMetric['tone']) {
		if (tone === 'urgent') return 'border-rose-300 bg-rose-50';
		if (tone === 'attention') return 'border-amber-300 bg-amber-50';
		return 'border-border bg-surface';
	}

	function linkHref(href: string) {
		if (href.startsWith('#') || href.startsWith('?')) return href;
		return `${href}${shopQuery}`;
	}
</script>

<div class="space-y-6 pb-28 sm:pb-0" aria-busy={loading}>
	<header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-xl font-bold text-ink">{title}</h1>
			<p class="text-sm text-ink-muted">{subtitle}</p>
		</div>
		<div class="hidden flex-wrap items-center gap-2 sm:flex">
			{#if headerActions}
				{@render headerActions()}
			{:else}
				{#if canExport && exportHref}
					<form method="post" action={exportHref}>
						<button type="submit" class="c-btn-secondary c-btn-sm min-h-11 px-4">Export CSV</button>
					</form>
				{/if}
				<a class="c-btn-primary c-btn-sm min-h-11 px-4" href={mobilePrimaryHref}>{mobilePrimaryLabel}</a>
			{/if}
		</div>
	</header>

	{#if !payoutsReachable}
		<div class="rounded-md border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
			Payout data is temporarily unavailable. This page still works; balances refresh when the ledger reconnects.
		</div>
	{/if}

	{#if conflictMessage}
		<div class="rounded-md border border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
			{conflictMessage}
		</div>
	{/if}

	{#if loading}
		<div class="grid gap-3" aria-hidden="true">
			<div class="c-card h-24 animate-pulse bg-surface-muted"></div>
			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{#each Array(3) as _, i (i)}
					<div class="c-card h-28 animate-pulse bg-surface-muted"></div>
				{/each}
			</div>
			<div class="c-card overflow-hidden">
				{#each Array(skeletonRows) as _, j (j)}
					<div class="h-12 animate-pulse border-b border-border bg-surface-muted/60"></div>
				{/each}
			</div>
		</div>
	{:else}
		<div class="c-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<p class="text-xs font-semibold uppercase tracking-wide text-ink-muted">{healthLabel}</p>
				<p class="text-4xl font-bold tabular-nums text-ink">{health.score}</p>
			</div>
			<div class="h-3 max-w-xs flex-1 overflow-hidden rounded-full bg-surface-muted">
				<div class="h-full rounded-full bg-brand transition-all duration-500" style={`width: ${health.score}%`}></div>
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
						href={linkHref(m.href)}
					>
						<p class="text-xs text-ink-muted">{m.label}</p>
						<p class="text-2xl font-bold tabular-nums text-ink">{m.value}</p>
						<p class="mt-1 text-xs text-ink-muted">{m.hint}</p>
					</a>
				</li>
			{/each}
		</ul>

		{@render children()}
	{/if}
</div>

<div class="fixed bottom-0 left-0 right-0 z-30 flex gap-2 border-t border-border bg-surface p-4 sm:hidden">
	{#if canExport && exportHref}
		<form method="post" action={exportHref} class="flex-1">
			<button type="submit" class="c-btn-secondary c-btn-sm min-h-11 w-full">Export</button>
		</form>
	{/if}
	<a class="c-btn-primary c-btn-sm min-h-11 flex-1 text-center leading-[2.75rem] no-underline" href={mobilePrimaryHref}>
		{mobilePrimaryLabel}
	</a>
</div>