<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import Price from '#lib/components/ui/Price.svelte';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/checkout-success.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data }: PageProps = $props();

	const successCrumbs = crumbs(
		{ label: m.common_cart(), href: '/cart' },
		{ label: m.common_checkout(), href: '/checkout' },
		{ label: m.common_confirmation() }
	);
	const orderNumber = $derived(data.order?.orderNumber ?? null);
	const flashEndsLabel = $derived(
		data.order?.totalCents != null ? m.checkout_success_total() : null
	);
</script>

<StorefrontSeoHead
	title={m.checkout_success_seo_title()}
	description={m.checkout_success_seo_desc()}
	path="/checkout/success"
	indexable={false}
	jsonLd={webPageJsonLd(page.url.origin, m.checkout_success_seo_title(), '/checkout/success')}
/>

<StorefrontPageShell uxsRoute="/checkout/success" breadcrumbs={successCrumbs}>
	<div class="c-container max-w-lg py-16 text-center">
		<h1 class="text-2xl font-bold text-green-700">{m.checkout_success_title()}</h1>
		{#if orderNumber}
			<p class="mt-4 text-ink-muted">
				{m.checkout_success_order({ number: orderNumber })}
			</p>
			{#if data.order}
				<p class="mt-2 text-sm text-ink-muted">
					{flashEndsLabel} <Price cents={data.order.totalCents} />
				</p>
			{/if}
			{#if data.showBankInstructions}
				<div
					class="mt-6 rounded-sm border border-border bg-surface-muted p-4 text-left text-sm text-ink"
				>
					<h2 class="font-semibold">{m.checkout_success_bank_title()}</h2>
					<p class="mt-2 whitespace-pre-wrap text-ink-muted">{data.bankInstructions}</p>
					<p class="mt-2 text-xs text-ink-muted">
						{m.checkout_success_bank_ref({ number: orderNumber })}
					</p>
				</div>
			{/if}
		{:else}
			<p class="mt-4 text-ink-muted">{m.checkout_success_email()}</p>
		{/if}
		<div class="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
			<a href="/orders/track" class="c-btn-secondary c-touch inline-flex justify-center">
				{m.checkout_success_track_guest()}
			</a>
			<a href="/account/orders" class="c-btn-primary c-touch inline-flex justify-center">
				{m.checkout_success_account_orders()}
			</a>
		</div>
		<a href="/search" class="mt-4 inline-block text-sm text-brand no-underline hover:underline">
			{m.common_continue_shopping()}
		</a>
	</div>
</StorefrontPageShell>