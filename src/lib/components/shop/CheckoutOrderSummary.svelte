<script lang="ts">
	import Price from '#lib/components/ui/Price.svelte';
	import type { CheckoutPreview } from '#lib/domain/checkout-preview.ts';

	let {
		lines,
		preview,
		settlementCurrency = 'MMK' as 'USD' | 'MMK',
		loading = false
	}: {
		lines: { id: number; product: { title: string }; qty: number; lineTotalCents: number }[];
		preview: CheckoutPreview;
		settlementCurrency?: 'USD' | 'MMK';
		loading?: boolean;
	} = $props();

	const membershipCheckout = $derived(preview.discountSource === 'membership');
	const shippingNote = $derived(
		preview.freeShipping ? (membershipCheckout ? ' (member free shipping)' : ' (free promo)') : ''
	);
</script>

<aside class="c-card h-fit space-y-3 p-6 lg:sticky lg:top-8 lg:self-start">
	<h2 class="font-bold text-ink">Order summary</h2>
	{#if loading}<p class="text-xs text-ink-muted">Updating totals…</p>{/if}
	{#each lines as line (line.id)}
		<div class="flex justify-between text-sm">
			<span class="text-ink-muted">{line.product.title} × {line.qty}</span>
			<Price cents={line.lineTotalCents} catalogBase={settlementCurrency} />
		</div>
	{/each}
	<hr class="border-border" />
	<div class="flex justify-between text-sm">
		<span>Subtotal</span><Price cents={preview.subtotal} catalogBase={settlementCurrency} />
	</div>
	{#if preview.discount > 0}
		<div class="flex justify-between text-sm text-green-700">
			<span>{preview.discountSource === 'membership' ? 'Membership savings' : 'Promotional savings'}</span>
			<span>-<Price cents={preview.discount} catalogBase={settlementCurrency} /></span>
		</div>
	{/if}
	{#if preview.couponMessage}
		<p class="text-xs text-green-700">{preview.couponMessage}</p>
	{/if}
	<div class="flex justify-between text-sm">
		<span>Shipping{shippingNote}</span>
		<Price cents={preview.shipping} catalogBase={settlementCurrency} />
	</div>
	{#if preview.tax > 0}
		<div class="flex justify-between text-sm">
			<span>{preview.taxLabel ?? 'Tax'}</span>
			<Price cents={preview.tax} catalogBase={settlementCurrency} />
		</div>
	{/if}
	{#if preview.codFee > 0}
		<div class="flex justify-between text-sm">
			<span>COD service fee</span>
			<Price cents={preview.codFee} catalogBase={settlementCurrency} />
		</div>
	{/if}
	<div class="flex justify-between border-t border-border pt-3 text-lg font-bold text-ink">
		<span>Order total</span>
		<Price cents={preview.total} catalogBase={settlementCurrency} />
	</div>
	{#if preview.displayTotalLabel}
		<p class="text-xs text-ink-muted">
			Also {preview.displayTotalLabel} at current FX (regional display)
		</p>
	{/if}
</aside>
