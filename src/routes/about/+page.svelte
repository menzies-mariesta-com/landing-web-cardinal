<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import StorefrontTrustStrip from '#lib/components/shop/StorefrontTrustStrip.svelte';
	import { MARIESTA_SUPPORT_EMAIL } from '#lib/domain/policies.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/about.ts';
	import * as m from '#lib/paraglide/messages.js';

	void I18N_STOREFRONT_ROUTE;

	const aboutCrumbs = crumbs({ label: m.common_about() });
</script>

<StorefrontSeoHead
	title={m.about_seo_title()}
	description={m.about_seo_desc()}
	path="/about"
	jsonLd={webPageJsonLd(page.url.origin, m.about_seo_title(), '/about')}
/>

<StorefrontPageShell uxsRoute="/about" breadcrumbs={aboutCrumbs} showTrustBar={false}>
	<StorefrontTrustStrip compact />

	<div class="border-b border-border bg-gradient-to-b from-brand-soft/30 to-transparent">
		<div class="c-container max-w-3xl py-10 md:py-14">
			<p class="text-xs font-semibold tracking-widest text-brand uppercase">{m.about_kicker()}</p>
			<h1 class="mt-1 text-3xl font-bold text-ink md:text-4xl">{m.about_title()}</h1>
			<p class="mt-4 text-base leading-relaxed text-ink-muted">
				{m.about_lead()}
			</p>
			<div class="mt-8 flex flex-wrap gap-3">
				<a class="c-btn-primary c-touch min-h-11 px-5 py-2.5" href="/search">{m.about_browse()}</a>
				<a class="c-btn-secondary c-touch min-h-11 px-5 py-2.5" href="/contact">{m.about_support()}</a>
			</div>
		</div>
	</div>

	<div class="c-container max-w-3xl space-y-6 py-10 md:py-12">
		<section class="c-card p-5" aria-labelledby="about-sourcing">
			<h2 id="about-sourcing" class="text-lg font-bold text-ink">{m.about_sourcing_title()}</h2>
			<p class="mt-2 text-sm leading-relaxed text-ink-muted">
				{m.about_sourcing_body()}
			</p>
		</section>
		<section class="c-card p-5" aria-labelledby="about-support">
			<h2 id="about-support" class="text-lg font-bold text-ink">{m.about_buyer_title()}</h2>
			<p class="mt-2 text-sm leading-relaxed text-ink-muted">
				{m.about_buyer_body()}
				<a class="text-brand" href="/contact">{m.common_contact()}</a>
				<span aria-hidden="true"> · </span>
				<a class="text-brand" href={`mailto:${MARIESTA_SUPPORT_EMAIL}`}>{MARIESTA_SUPPORT_EMAIL}</a>
				<span aria-hidden="true"> · </span>
				<a class="text-brand" href="/returns">{m.common_returns()}</a>
			</p>
		</section>
	</div>
</StorefrontPageShell>