<script lang="ts">
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { stockLabel } from '#lib/stock.ts';
	import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';
	import * as m from '#lib/paraglide/messages.js';

	type Variant = {
		id: number;
		sku: string;
		priceCents: number;
		compareAtCents: number | null;
		stockQty: number;
		reservedQty: number;
		lowStockThreshold: number;
	};

	let {
		productId,
		variants,
		selectedVariantId = $bindable(0),
		qty = $bindable(1),
		flashLabel = null,
		flashEndsAt = null,
		inCompareList,
		prefsEnabled,
		sizeGuides = [],
		priceCurrency = 'USD' as 'USD' | 'MMK',
		class: className = '',
		sticky = false
	}: {
		productId: number;
		variants: Variant[];
		selectedVariantId?: number;
		qty?: number;
		flashLabel?: string | null;
		flashEndsAt?: string | null;
		inCompareList: boolean;
		prefsEnabled: boolean;
		sizeGuides?: { name: string; body: string }[];
		priceCurrency?: 'USD' | 'MMK';
		class?: string;
		sticky?: boolean;
	} = $props();

	const selectedVariant = $derived(
		variants.find((v) => v.id === selectedVariantId) ?? variants[0]
	);

	$effect.pre(() => {
		if (selectedVariantId === 0 && variants[0]) selectedVariantId = variants[0].id;
	});
</script>

<div
	class="c-card space-y-4 p-4 {sticky ? 'lg:sticky lg:top-4' : ''} {className}"
	data-uxs-feature="sticky-cart"
>
	{#if flashLabel}
		<p class="c-badge w-fit bg-brand text-white">{flashLabel}</p>
		{#if flashEndsAt}
			<p class="text-xs text-ink-muted">
				{m.product_ends_at({ when: new Date(flashEndsAt).toLocaleString(activeBcp47Locale()) })}
			</p>
		{/if}
	{/if}

	{#if selectedVariant}
		<div class="space-y-1">
			{#if selectedVariant.compareAtCents && selectedVariant.compareAtCents > selectedVariant.priceCents}
				<p class="text-xs text-ink-muted">
					{m.product_list_price()}:
					<s class="ml-1">
						<Price cents={selectedVariant.compareAtCents} catalogBase={priceCurrency} />
					</s>
				</p>
			{/if}
			<p class="text-2xl text-ink">
				<Price cents={selectedVariant.priceCents} catalogBase={priceCurrency} class="font-medium" />
			</p>
			<p class="text-sm text-green-700">
				{stockLabel(
					selectedVariant.stockQty,
					selectedVariant.reservedQty,
					selectedVariant.lowStockThreshold
				)}
			</p>
		</div>
	{/if}

	{#if variants.length > 1}
		<label class="block text-sm text-ink">
			<span class="font-bold">{m.product_style()}</span>
			<HoverSelect
				class="mt-1"
				value={String(selectedVariantId)}
				onselect={(v) => (selectedVariantId = Number(v))}
				options={variants.map((v) => ({ value: String(v.id), label: v.sku }))}
			/>
		</label>
	{/if}

	<label class="block text-sm text-ink">
		<span class="font-bold">{m.product_quantity()}</span>
		<input
			class="c-input mt-1 max-w-[6rem]"
			type="number"
			name="qtyDisplay"
			min="1"
			max="99"
			bind:value={qty}
		/>
	</label>

	<form method="post" action="?/addToCart">
		<input type="hidden" name="variantId" value={selectedVariantId} />
		<input type="hidden" name="qty" value={qty} />
		<button type="submit" class="c-btn-primary c-touch w-full py-3 text-base">
			{m.product_add_cart()}
		</button>
	</form>
	<form method="post" action="?/wishlist">
		<input type="hidden" name="productId" value={productId} />
		<button type="submit" class="c-btn-secondary c-touch mt-2 w-full">{m.product_add_wishlist()}</button>
	</form>
	<form method="post" action="?/compare">
		<button type="submit" class="c-btn-ghost mt-2 w-full text-sm" disabled={!prefsEnabled}>
			{inCompareList ? m.product_remove_compare() : m.product_add_compare()}
		</button>
	</form>

	<p class="border-t border-border pt-3 text-xs text-ink-muted">
		<a href="/returns" class="text-brand">{m.product_returns_link()}</a>
	</p>

	{#if sizeGuides.length}
		<div class="border-t border-border pt-3 text-sm">
			<p class="font-bold text-ink">{m.category_size_guide()}</p>
			{#each sizeGuides as guide (guide.name)}
				<div class="mt-2">
					<p class="text-xs font-semibold text-ink-muted">{guide.name}</p>
					<p class="mt-1 whitespace-pre-wrap text-ink-muted">{guide.body}</p>
				</div>
			{/each}
		</div>
	{/if}
</div>