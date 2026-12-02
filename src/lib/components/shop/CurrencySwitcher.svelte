<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { ShopDisplayCurrency } from '#lib/domain/currency.ts';
	import { toasts } from '#lib/ui/toast.svelte.ts';

	let {
		currency,
		multiCurrencyEnabled = false
	}: { currency: ShopDisplayCurrency; multiCurrencyEnabled?: boolean } = $props();

	let pending = $state<ShopDisplayCurrency | null>(null);
	let active = $derived(pending ?? currency);

	async function setCurrency(next: ShopDisplayCurrency) {
		if (next === currency || pending) return;
		pending = next;
		const res = await fetch('/api/currency', {
			method: 'POST',
			credentials: 'same-origin',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ currency: next })
		});
		pending = null;
		if (!res.ok) {
			toasts.push({
				variant: 'error',
				title: 'Currency not updated',
				message: 'Please try again.'
			});
			return;
		}
		toasts.push({
			variant: 'info',
			title: next === 'MMK' ? 'Showing prices in MMK' : 'Showing prices in USD',
			message:
				next === 'MMK'
					? 'Amounts use your store exchange rate from admin settings.'
					: 'Catalog prices match the USD entered in admin.'
		});
		await invalidateAll();
	}
</script>

{#if multiCurrencyEnabled}
<div class="flex items-center gap-1.5" role="group" aria-label="Display currency">
	<span class="sr-only">Display currency</span>
	<div class="flex rounded-sm border border-white/35 bg-black/15 p-0.5">
		{#each ['MMK', 'USD'] as code (code)}
			<button
				type="button"
				class="min-w-[2.75rem] rounded-sm px-2 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-soft disabled:opacity-60
					{active === code
					? 'bg-white text-header-sub shadow-sm'
					: 'text-white/90 hover:bg-white/15'}"
				aria-pressed={active === code}
				disabled={pending !== null}
				onclick={() => setCurrency(code as ShopDisplayCurrency)}
			>
				{code}
			</button>
		{/each}
	</div>
</div>
{:else}
	<span class="rounded-sm border border-white/35 bg-black/15 px-2 py-1.5 text-xs font-semibold text-white/90" title="Prices in Myanmar kyat"
		>MMK</span
	>
{/if}