<script lang="ts">
	import Price from '#lib/components/ui/Price.svelte';
	import type { CheckoutPreview } from '#lib/domain/checkout-preview.ts';

	let {
		lines,
		preview,
		loading = false
	}: {
		lines: { id: number; product: { title: string }; qty: number; lineTotalCents: number }[];
		preview: CheckoutPreview;
		loading?: boolean;
	} = $props();
</script>

<aside class="c-card h-fit space-y-3 p-6 lg:sticky lg:top-8 lg:self-start">
	<h2 class="font-bold text-ink">Order summary</h2>
	{#if loading}<p class="text-xs text-ink-muted">Updating totals…</p>{/if}
	{#each lines as line (line.id)}
		<div class="flex justify-between text-sm">
			<span class="text-ink-muted">{line.product.title} × {line.qty}</span>
			<Price cents={line.lineTotalCents} />
		</div>
	{/each}
	<hr class="border-border" />
	<div class="flex justify-between text-sm">
		<span>Subtotal</span><Price cents={preview.subtotal} />
	</div>
	{#if preview.discount > 0}
		<div class="flex justify-between text-sm text-green-700">
			<span>Promotional savings</span>
			<span>-<Price cents={preview.discount} /></span>
		</div>
	{/if}
	{#if preview.couponMessage}
		<p class="text-xs text-green-700">{preview.couponMessage}</p>
	{/if}
	<div class="flex justify-between text-sm">
		<span>Shipping{preview.freeShipping ? ' (free promo)' : ''}</span>
		<Price cents={preview.shipping} />
	</div>
	{#if preview.tax > 0}
		<div class="flex justify-between text-sm">
			<span>{preview.taxLabel ?? 'Tax'}</span>
			<Price cents={preview.tax} />
		</div>
	{/if}
	{#if preview.codFee > 0}
		<div class="flex justify-between text-sm">
			<span>COD service fee</span>
			<Price cents={preview.codFee} />
		</div>
	{/if}
	<div class="flex justify-between border-t border-border pt-3 text-lg font-bold text-ink">
		<span>Order total</span>
		<Price cents={preview.total} />
	</div>
	{#if preview.displayTotalLabel}
		<p class="text-xs text-ink-muted">
			Also {preview.displayTotalLabel} at current FX (regional display)
		</p>
	{/if}
</aside>
