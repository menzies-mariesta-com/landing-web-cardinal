<script lang="ts">
	import Price from '#lib/components/ui/Price.svelte';
	import StorefrontEmptyState from '#lib/components/shop/StorefrontEmptyState.svelte';
	import StorefrontImage from '#lib/components/shop/StorefrontImage.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { validateQty } from '#lib/storefront/form-validation.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/cart.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data, form }: PageProps = $props();

	const cartCrumbs = crumbs({ label: m.common_cart() });

	let qtyErrors = $state<Record<number, string>>({});

	function onQtyInput(lineId: number, value: string) {
		const err = validateQty(Number(value));
		qtyErrors = err
			? { ...qtyErrors, [lineId]: err.message }
			: Object.fromEntries(Object.entries(qtyErrors).filter(([id]) => Number(id) !== lineId));
	}
</script>

<StorefrontSeoHead
	title={m.cart_seo_title()}
	description={m.cart_seo_desc()}
	path="/cart"
	indexable={false}
	jsonLd={webPageJsonLd(page.url.origin, m.cart_title(), '/cart')}
/>

<StorefrontPageShell uxsRoute="/cart" breadcrumbs={cartCrumbs}>
	<div class="c-container max-w-4xl py-8">
		<h1 class="text-2xl font-bold text-ink">{m.cart_title()}</h1>
		{#if form?.message}
			<p class="mt-3 text-sm text-red-600" role="alert">{form.message}</p>
		{/if}
		{#if data.lines.length === 0}
			<div class="mt-6">
				<StorefrontEmptyState
					title={m.cart_empty_title()}
					description={m.cart_empty_desc()}
					primaryHref="/search"
					primaryLabel={m.cart_continue()}
					secondaryHref="/c/tech"
					secondaryLabel={m.cart_browse_tech()}
				/>
			</div>
		{:else}
			<ul class="mt-6 divide-y divide-border rounded-sm border border-border bg-surface">
				{#each data.lines as line (line.id)}
					<li class="flex flex-wrap items-center justify-between gap-4 p-4">
						<div class="flex min-w-0 flex-1 items-center gap-3">
							<StorefrontImage
								src={line.imageUrl}
								alt={line.product.title}
								class="h-16 w-16 shrink-0 rounded-sm border border-border object-contain"
								width={64}
								height={64}
							/>
							<div class="min-w-0">
								<a href={`/p/${line.product.slug}`} class="font-medium text-ink no-underline hover:text-brand"
									>{line.product.title}</a
								>
								<p class="text-xs text-ink-muted">{line.variant.sku}</p>
							</div>
						</div>
						<div class="flex flex-col items-end gap-1">
							<form method="post" action="?/update" class="flex items-center gap-2">
								<input type="hidden" name="lineId" value={line.id} />
								<label class="text-xs text-ink-muted">
									{m.cart_qty()}
									<input
										class="c-input c-touch ml-1 w-16"
										name="qty"
										type="number"
										min="1"
										max="99"
										value={line.qty}
										aria-invalid={qtyErrors[line.id] ? 'true' : undefined}
										aria-describedby={qtyErrors[line.id] ? `qty-err-${line.id}` : undefined}
										oninput={(e) => onQtyInput(line.id, e.currentTarget.value)}
									/>
								</label>
								<button class="c-btn-secondary c-btn-sm c-touch" type="submit" disabled={!!qtyErrors[line.id]}
									>{m.cart_update()}</button
								>
							</form>
							{#if qtyErrors[line.id]}
								<p id="qty-err-{line.id}" class="text-xs text-red-600">{qtyErrors[line.id]}</p>
							{/if}
						</div>
						<form method="post" action="?/remove">
							<input type="hidden" name="lineId" value={line.id} />
							<button class="c-btn-ghost c-btn-sm c-touch text-red-600" type="submit">{m.cart_remove()}</button>
						</form>
						<Price cents={line.lineTotalCents} class="min-w-[5rem] text-right font-semibold" />
					</li>
				{/each}
			</ul>
			<div class="mt-6 flex min-h-[3rem] items-center justify-between border-t border-border pt-4">
				<span class="text-lg text-ink">{m.cart_subtotal()}</span>
				<Price cents={data.subtotal} class="text-xl font-bold" />
			</div>
			<div class="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
				<a href="/search" class="c-btn-secondary c-touch inline-flex justify-center sm:order-1">{m.cart_continue()}</a>
				<a href="/checkout" class="c-btn-primary c-touch inline-flex w-full justify-center py-3 sm:order-2 sm:ml-auto sm:w-auto"
					>{m.cart_proceed()}</a
				>
			</div>
		{/if}
	</div>
</StorefrontPageShell>