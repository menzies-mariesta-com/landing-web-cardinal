<script lang="ts">
	import PolicyDocument from '#lib/components/legal/PolicyDocument.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import {
		MARIESTA_SUPPORT_EMAIL,
		POLICY_LAST_UPDATED,
		STORE_RETURN_WINDOW_DAYS,
		returnAndWarrantyPolicy
	} from '#lib/domain/policies.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/returns.ts';
	import * as m from '#lib/paraglide/messages.js';

	void I18N_STOREFRONT_ROUTE;

	const returnsCrumbs = crumbs({ label: m.common_returns() });
</script>

<StorefrontSeoHead
	title={m.returns_seo_title()}
	description={m.returns_seo_desc({ days: STORE_RETURN_WINDOW_DAYS })}
	path="/returns"
	jsonLd={webPageJsonLd(page.url.origin, m.returns_title(), '/returns')}
/>

<StorefrontPageShell uxsRoute="/returns" breadcrumbs={returnsCrumbs} showTrustBar={false}>
<div class="border-b border-border bg-gradient-to-b from-brand-soft/40 to-transparent">
	<div class="c-container py-12 md:py-16">
		<header class="max-w-3xl">
			<p class="text-xs font-semibold tracking-widest text-brand uppercase">{m.returns_kicker()}</p>
			<h1 class="mt-1 text-3xl font-bold text-ink md:text-4xl">{m.returns_title()}</h1>
			<p class="mt-4 text-sm leading-relaxed text-ink-muted md:text-base">
				{m.returns_lead()}
			</p>
		</header>
		<dl class="mt-8 grid gap-4 sm:grid-cols-3">
			<div class="c-card p-4">
				<dt class="text-xs font-semibold text-brand uppercase">{m.returns_window_label()}</dt>
				<dd class="mt-1 text-2xl font-bold text-ink">{m.returns_window_days({ days: STORE_RETURN_WINDOW_DAYS })}</dd>
				<dd class="mt-1 text-xs text-ink-muted">{m.returns_window_note()}</dd>
			</div>
			<div class="c-card p-4">
				<dt class="text-xs font-semibold text-brand uppercase">{m.returns_refund_label()}</dt>
				<dd class="mt-1 text-2xl font-bold text-ink">{m.returns_refund_range()}</dd>
				<dd class="mt-1 text-xs text-ink-muted">{m.returns_refund_note()}</dd>
			</div>
			<div class="c-card p-4">
				<dt class="text-xs font-semibold text-brand uppercase">{m.returns_repair_label()}</dt>
				<dd class="mt-1 text-2xl font-bold text-ink">{m.returns_repair_lifetime()}</dd>
				<dd class="mt-1 text-xs text-ink-muted">{m.returns_repair_note()}</dd>
			</div>
		</dl>
	</div>
</div>

<div class="c-container py-10 md:py-14">
	<PolicyDocument sections={returnAndWarrantyPolicy} lastUpdated={POLICY_LAST_UPDATED} />
	<p class="mt-10 text-center text-sm text-ink-muted">
		<a class="text-brand" href="/contact">{m.returns_contact_support()}</a>
		<span aria-hidden="true"> · </span>
		<a class="text-brand" href={`mailto:${MARIESTA_SUPPORT_EMAIL}`}>{MARIESTA_SUPPORT_EMAIL}</a>
	</p>
</div>
</StorefrontPageShell>