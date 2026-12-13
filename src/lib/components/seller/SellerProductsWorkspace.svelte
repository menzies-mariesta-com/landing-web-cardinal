<script lang="ts">
	import { enhance } from '$app/forms';
	import { navigating } from '$app/state';
	import Price from '#lib/components/ui/Price.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import { LINEAGE_NAV } from '#lib/domain/lineage.ts';
	import {
		buildSellerProductMetrics,
		sellerHealthScore,
		sellerProductsEmptyState,
		type SellerProductRow
	} from '#lib/domain/seller-products.ts';
	import type { SellerActionMetric } from '#lib/domain/seller-dashboard.ts';
	import { formatGroupedAmount, parseGroupedAmount } from '#lib/format.ts';
	type Category = { id: number; name: string };
	type Variant = {
		productId: number;
		priceCents: number;
		stockQty: number;
		reservedQty: number;
		lowStockThreshold: number;
	};

	let {
		stats,
		payouts,
		permissions,
		shopQuery = '',
		products,
		variants,
		categories,
		actionResult
	}: {
		stats: {
			total: number;
			draft: number;
			active: number;
			archived: number;
			lowStock: number;
		};
		payouts: { ledgerReachable: boolean; pendingCents: number };
		permissions: { canExport: boolean; canAdjust: boolean; canViewPayouts: boolean };
		shopQuery?: string;
		products: SellerProductRow[];
		variants: Variant[];
		categories: Category[];
		actionResult?: Record<string, unknown> & {
			message?: string;
			conflict?: boolean;
			saved?: boolean;
			undoArchive?: boolean;
			archivedIds?: number[];
		};
	} = $props();

	let selected = $state(new Set<number>());
	let undoToast = $state<{ message: string; action: string; ids: number[] } | null>(null);
	let conflictBanner = $state<string | null>(null);
	let createPriceCurrency = $state<'USD' | 'MMK'>('USD');

	const createPriceFractionDigits = $derived(createPriceCurrency === 'MMK' ? 0 : 2);

	function blurCreatePrice(e: FocusEvent) {
		const el = e.currentTarget as HTMLInputElement;
		const n = parseGroupedAmount(el.value);
		if (el.value.trim() === '') return;
		el.value = formatGroupedAmount(n, createPriceFractionDigits);
	}

	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerProductMetrics({ stats, payouts, permissions }));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerProductsEmptyState(stats));

	const variantByProduct = $derived(
		Object.fromEntries(variants.map((v) => [v.productId, v])) as Record<number, Variant>
	);

	function toneClass(tone: SellerActionMetric['tone']) {
		if (tone === 'urgent') return 'border-rose-300 bg-rose-50';
		if (tone === 'attention') return 'border-amber-300 bg-amber-50';
		return 'border-border bg-surface';
	}

	function hrefWithShop(path: string) {
		return `${path}${shopQuery}`;
	}

	function toggle(id: number) {
		const next = new Set(selected);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		selected = next;
	}

	function allSelected() {
		return products.length > 0 && products.every((p) => selected.has(p.id));
	}

	function toggleAll() {
		if (allSelected()) selected = new Set();
		else selected = new Set(products.map((p) => p.id));
	}

	$effect(() => {
		if (actionResult?.undoArchive && actionResult.archivedIds) {
			const ids = actionResult.archivedIds as number[];
			undoToast = {
				message: `Archived ${ids.length} listing${ids.length === 1 ? '' : 's'}`,
				action: '?/undoArchive',
				ids
			};
		}
		if (actionResult?.conflict) conflictBanner = (actionResult.message as string) ?? 'Someone else updated this product.';
		if (actionResult?.saved) conflictBanner = null;
	});
</script>

<div class="space-y-6 pb-28 sm:pb-0" aria-busy={loading}>
	<header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
		<div>
			<h1 class="text-xl font-bold text-ink">Products</h1>
			<p class="text-sm text-ink-muted">{health.summary}</p>
		</div>
		<div class="hidden flex-wrap gap-2 sm:flex">
			{#if permissions.canExport}
				<form method="post" action="{hrefWithShop('/seller/products')}?/exportCsv">
					<button type="submit" class="c-btn-secondary c-btn-sm min-h-11 px-4">Export CSV</button>
				</form>
			{/if}
			<a class="c-btn-primary c-btn-sm min-h-11 px-4" href="#new-product">New product</a>
		</div>
	</header>

	{#if !payouts.ledgerReachable}
		<div class="rounded-md border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
			Payout data is temporarily unavailable. Catalog edits and orders still work; balances refresh when the ledger
			reconnects.
		</div>
	{/if}

	{#if conflictBanner}
		<div class="rounded-md border border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
			{conflictBanner} Reload to see the latest version.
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
				{#each Array(5) as _, j (j)}
					<div class="h-12 border-b border-border bg-surface-muted/60 animate-pulse"></div>
				{/each}
			</div>
		</div>
	{:else}
		<div class="c-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<p class="text-xs font-semibold uppercase tracking-wide text-ink-muted">Catalog health</p>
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
						href={m.href.startsWith('#') ? m.href : hrefWithShop(m.href)}
					>
						<p class="text-xs text-ink-muted">{m.label}</p>
						<p class="text-2xl font-bold tabular-nums text-ink">{m.value}</p>
						<p class="mt-1 text-xs text-ink-muted">{m.hint}</p>
					</a>
				</li>
			{/each}
		</ul>

		<section id="new-product" class="c-card p-5">
			<h2 class="text-sm font-bold text-ink">New product</h2>
			<p class="mt-1 text-xs text-ink-muted">Draft until Cardinal approves in admin moderation.</p>
			{#if actionResult?.message && !actionResult.conflict}
				<p class="mt-2 text-sm text-red-600">{actionResult.message}</p>
			{/if}
			<form method="post" action="?/create" class="mt-4 grid gap-3 md:grid-cols-2">
				<input class="c-input" name="title" placeholder="Title" required />
				<input class="c-input font-mono text-sm" name="slug" placeholder="slug" required />
				<HoverSelect
					name="categoryId"
					class="md:col-span-2"
					placeholder="Category (platform)"
					options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
				/>
				<HoverSelect
					name="lineage"
					value="relic"
					options={LINEAGE_NAV.map((l) => ({ value: l.tag, label: l.label }))}
				/>
				<input class="c-input" name="sku" placeholder="SKU" required />
				<HoverSelect
					name="priceCurrency"
					bind:value={createPriceCurrency}
					options={[
						{ value: 'USD', label: 'USD' },
						{ value: 'MMK', label: 'MMK' }
					]}
				/>
				<input
					class="c-input"
					name="price"
					type="text"
					inputmode="decimal"
					autocomplete="off"
					placeholder={createPriceCurrency === 'MMK' ? '0' : '0.00'}
					required
					onblur={blurCreatePrice}
				/>
				<input class="c-input" name="stock" type="number" placeholder="Stock" />
				<button class="c-btn-primary c-btn-sm md:col-span-2 md:w-fit min-h-11" type="submit">Create product</button>
			</form>
		</section>

		{#if permissions.canAdjust && selected.size > 0}
			<form
				method="post"
				action="?/batchArchive"
				class="sticky top-2 z-10 flex flex-wrap items-center gap-2 rounded-md border border-border bg-surface p-3 shadow-sm"
			>
				{#each [...selected] as id (id)}
					<input type="hidden" name="productId" value={id} />
				{/each}
				<span class="text-sm text-ink-muted">{selected.size} selected</span>
				<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Archive selected</button>
			</form>
		{/if}

		<div class="c-card overflow-x-auto">
			<table class="c-table w-full">
				<thead>
					<tr>
						{#if permissions.canAdjust}
							<th class="w-10">
								<input type="checkbox" checked={allSelected()} onchange={toggleAll} aria-label="Select all" />
							</th>
						{/if}
						<th>Product</th>
						<th>Status</th>
						<th class="text-right">Price</th>
					</tr>
				</thead>
				<tbody>
					{#each products as p (p.id)}
						{@const v = variantByProduct[p.id]}
						<tr id={p.status === 'draft' ? 'catalog-drafts' : p.status === 'archived' ? 'catalog-archived' : p.status === 'active' ? 'catalog-active' : undefined}>
							{#if permissions.canAdjust}
								<td>
									<input
										type="checkbox"
										checked={selected.has(p.id)}
										onchange={() => toggle(p.id)}
										aria-label={`Select ${p.title}`}
									/>
								</td>
							{/if}
							<td>
								<form
									method="post"
									action="?/autosaveTitle"
									use:enhance={() => {
										return async ({ result }) => {
											if (result.type === 'failure' && result.data?.conflict) {
												conflictBanner = String(result.data.message ?? 'Conflict');
											}
										};
									}}
									class="flex min-w-48 flex-col gap-1"
								>
									<input type="hidden" name="productId" value={p.id} />
									<input type="hidden" name="updatedAt" value={p.updatedAtIso} />
									<input
										class="c-input c-input-sm w-full"
										name="title"
										value={p.title}
										onchange={(e) => e.currentTarget.form?.requestSubmit()}
										aria-label={`Title for ${p.slug}`}
									/>
								</form>
								<a class="text-xs text-ink-muted no-underline hover:text-brand" href="/p/{p.slug}">View PDP</a>
							</td>
							<td>{p.status}</td>
							<td class="text-right">
								{#if v}
									<Price
										cents={v.priceCents}
										catalogBase={p.priceCurrency === 'MMK' ? 'MMK' : 'USD'}
									/>
								{/if}
								{#if v && v.stockQty - v.reservedQty <= v.lowStockThreshold}
									<span id="catalog-stock" class="block text-xs text-amber-700">Low stock</span>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

{#if undoToast}
	<div class="fixed bottom-24 left-4 right-4 z-40 flex items-center justify-between gap-3 rounded-md border border-border bg-ink px-4 py-3 text-sm text-surface shadow-lg sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-md">
		<span>{undoToast.message}</span>
		<form
			method="post"
			action="?/undoArchive"
			use:enhance={() => () => {
				undoToast = null;
			}}
		>
			{#each undoToast.ids as id (id)}
				<input type="hidden" name="productId" value={id} />
			{/each}
			<button type="submit" class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}

<div class="fixed bottom-0 left-0 right-0 z-30 flex gap-2 border-t border-border bg-surface p-4 sm:hidden">
	{#if permissions.canExport}
		<form method="post" action="{hrefWithShop('/seller/products')}?/exportCsv" class="flex-1">
			<button type="submit" class="c-btn-secondary c-btn-sm min-h-11 w-full">Export</button>
		</form>
	{/if}
	<a class="c-btn-primary c-btn-sm min-h-11 flex-1 text-center leading-[2.75rem]" href="#new-product">New product</a>
</div>