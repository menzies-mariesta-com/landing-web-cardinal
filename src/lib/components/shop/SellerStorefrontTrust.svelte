<script lang="ts">
	import {
		isSellerVerificationBadgeVisible,
		type StorefrontTrustSnapshot
	} from '#lib/domain/marketplace-storefront-trust.ts';

	type Props = { trust: StorefrontTrustSnapshot };
	let { trust }: Props = $props();

	let proveOpen = $state(false);
	const showBadge = $derived(isSellerVerificationBadgeVisible(trust.provenance));
</script>

<section class="mt-6 space-y-4 text-sm" aria-label="Seller trust">
	{#if showBadge}
		<div data-marketplace-trust="verification-badge" class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				class="inline-flex min-h-11 items-center gap-1 rounded-full bg-brand-soft px-3 py-1 font-medium text-brand"
				onclick={() => (proveOpen = !proveOpen)}
				aria-expanded={proveOpen}
			>
				Verified seller
				<span class="text-xs text-ink-muted">Tap to prove</span>
			</button>
			{#if proveOpen}
				<dl class="w-full rounded-sm border border-border bg-surface-muted/40 p-3 text-xs text-ink-muted">
					<div class="flex justify-between gap-4">
						<dt>Shop</dt>
						<dd class="text-ink">{trust.provenance.slug}</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt>Org ID</dt>
						<dd class="font-mono text-ink">{trust.provenance.organizationId}</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt>Verified since</dt>
						<dd class="text-ink">{trust.provenance.verifiedAt.slice(0, 10)}</dd>
					</div>
					<div class="flex justify-between gap-4">
						<dt>Partnership</dt>
						<dd class="text-ink">Approved</dd>
					</div>
				</dl>
			{/if}
		</div>
	{/if}

	<p data-marketplace-trust="fulfillment-sla" class="text-ink-muted">
		Fulfillment target: ship within <strong class="text-ink">{trust.slaHours}h</strong> after payment
		confirmation.
	</p>

	<p data-marketplace-trust="split-cart-clarity" class="text-ink-muted">
		Items from multiple sellers? Your
		<a class="text-brand no-underline" href="/cart">cart</a> ships each seller separately — no surprise
		combined postage at checkout.
	</p>

	<p data-marketplace-trust="dispute-timeline" class="text-ink-muted">
		Need help after purchase?
		<a class="text-brand no-underline" href="/account/disputes">Open a dispute</a> to upload evidence;
		sensitive fields are redacted in shared threads.
	</p>

	<div data-marketplace-trust="fee-breakdown" class="rounded-sm border border-border p-3">
		<p class="font-medium text-ink">Fees in plain language</p>
		<p class="mt-1 text-ink-muted">
			Cardinal charges this shop <strong class="text-ink">{(trust.takeRateBps / 100).toFixed(2)}%</strong>
			on each sale; that fee is included in the listed price — nothing extra at checkout.
		</p>
	</div>

	{#if trust.ordersPaused}
		<p data-marketplace-trust="seller-pause" class="rounded-sm bg-amber-50 px-3 py-2 text-ink">
			This seller paused new orders. Past orders and reviews stay visible.
		</p>
	{:else}
		<p data-marketplace-trust="seller-pause" class="sr-only">Seller accepting orders</p>
	{/if}

	<div data-marketplace-trust="take-rate-history">
		<p class="font-medium text-ink">Take-rate history</p>
		<ul class="mt-1 list-disc pl-5 text-ink-muted">
			{#each trust.takeRateHistory as row (row.effectiveFrom)}
				<li>
					Since {row.effectiveFrom}: {(row.bps / 100).toFixed(2)}%
				</li>
			{/each}
		</ul>
	</div>

	<div data-marketplace-trust="review-syndication-rules">
		<p class="font-medium text-ink">Review rules</p>
		<ul class="mt-1 list-disc pl-5 text-ink-muted">
			{#each trust.reviewSyndicationRules as rule (rule)}
				<li>{rule}</li>
			{/each}
		</ul>
	</div>

	<p data-marketplace-trust-na="moderation-keyboard" class="sr-only">
		Moderation keyboard triage lives in admin — not on public storefront.
	</p>
	<p data-marketplace-trust-na="org-invite-defaults" class="sr-only">
		Org invite defaults are managed in seller team settings — not on public storefront.
	</p>
</section>