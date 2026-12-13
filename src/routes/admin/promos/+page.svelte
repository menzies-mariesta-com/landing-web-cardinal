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
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { formatGroupedAmount, parseGroupedAmount } from '#lib/format.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const coupons = $derived(filterAdminRows(data.coupons, q, (c) => [c.code, c.type].join(' ')));
	let selected = $state(new Set<string>());

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}

	function formatValue(type: string, value: number) {
		if (type === 'percent') return `${value}%`;
		if (type === 'free_shipping') return '—';
		return null;
	}

	function blurPromoValue(e: FocusEvent) {
		const el = e.currentTarget as HTMLInputElement;
		if (el.value.trim() === '') return;
		const n = parseGroupedAmount(el.value);
		el.value = formatGroupedAmount(n, 0);
	}
</script>

<AdminFilterBar placeholder="Search promos…" />

<div class="mb-4 text-sm">
	<span class="c-badge">{data.coupons.length} coupons</span>
	<span class="c-badge ml-2">{data.activeCount} active</span>
</div>

<AdminIfCan permission="promos:create">
<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">Create coupon</h2>
	<AdminConfirmMoneyForm message="Create this promotion? It may affect order totals.">
		<form id="adm-promo-create" method="post" action="?/create" class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			<input class="c-input font-mono uppercase" name="code" placeholder="CODE" required />
			<HoverSelect
				name="type"
				value="percent"
				options={[
					{ value: 'percent', label: 'Percent off' },
					{ value: 'fixed', label: 'Fixed amount (cents)' },
					{ value: 'free_shipping', label: 'Free shipping' }
				]}
			/>
			<input
				class="c-input"
				name="value"
				type="text"
				inputmode="decimal"
				autocomplete="off"
				placeholder="Value"
				required
				onblur={blurPromoValue}
			/>
			<button class="c-btn-primary c-btn-sm" type="submit">Create</button>
		</form>
	</AdminConfirmMoneyForm>
	<AdminStickySaveBar formId="adm-promo-create" label="Create coupon" />
</section>
</AdminIfCan>

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Active &amp; scheduled</h2>
	{#if coupons.length === 0}
		<AdminEmptyQueue title="No promotions" href="/admin/promos" linkLabel="Create one above" />
	{:else}
	<AdminBulkListToolbar ids={coupons.map((c) => c.id)} {selected} onselectedchange={(n) => (selected = n)} label="promos" />
	<AdminResponsiveTable>
		{#snippet children()}
		<table class="c-table">
			<thead>
				<tr>
					<th class="w-8"></th>
					<th>Code</th>
					<th>Type</th>
					<th>Value</th>
					<th>Min subtotal</th>
					<th>Usage</th>
					<th>Window</th>
					<th>Status</th>
				</tr>
			</thead>
			<tbody>
				{#each coupons as c (c.id)}
					<tr>
						<td>
							<AdminBulkRowCheckbox id={c.id} checked={selected.has(String(c.id))} onchange={onRowSelect} />
						</td>
						<td class="font-mono font-semibold">{c.code}</td>
						<td class="capitalize">{c.type.replace('_', ' ')}</td>
						<td>
							{#if c.type === 'fixed'}
								<Price cents={c.value} />
							{:else}
								{formatValue(c.type, c.value) ?? c.value}
							{/if}
						</td>
						<td><Price cents={c.minSubtotalCents} /></td>
						<td class="text-xs">
							{c.usedCount}{c.usageLimit != null ? ` / ${c.usageLimit}` : ''}
						</td>
						<td class="text-xs text-ink-muted">
							{#if c.startsAt || c.endsAt}
								{#if c.startsAt}<AdminDateTime value={c.startsAt} />{:else}—{/if}
								→
								{#if c.endsAt}<AdminDateTime value={c.endsAt} />{:else}—{/if}
							{:else}
								Always on
							{/if}
						</td>
						<td>
							<span class="c-badge {c.isActive ? '' : 'opacity-60'}">{c.isActive ? 'Active' : 'Off'}</span>
						</td>
					</tr>
				{:else}
					<tr>
						<td colspan="7" class="py-6 text-center text-ink-muted">No promotions configured.</td>
					</tr>
				{/each}
			</tbody>
		</table>
		{/snippet}
	</AdminResponsiveTable>
	{/if}
</section>