<script lang="ts">
	import { navigating } from '$app/state';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellPlansMetrics,
		sellerHealthScore,
		sellPlansEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { PageProps } from './$types';

	let { data, form: rawForm }: PageProps = $props();
	const form = $derived(rawForm ?? undefined);
	const hero = $derived(data.blocks.find((b) => b.kind === 'hero'));
	const loading = $derived(Boolean(navigating.to));
	const stats = $derived({ planCount: data.plans.length });
	const metrics = $derived(buildSellPlansMetrics(stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellPlansEmptyState(stats));

	$effect(() => {
		if (form?.exportCsv && form.filename) {
			const blob = new Blob([String(form.exportCsv)], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = String(form.filename);
			a.click();
			URL.revokeObjectURL(url);
		}
	});
</script>

<StorefrontPageShell uxsRoute="/sell">
	<div class="c-container max-w-4xl py-10">
		<SellerUxShell
			title={hero?.title ?? 'Seller plans on Cardinal'}
			subtitle={health.summary}
			healthLabel="Plans health"
			{loading}
			{health}
			{metrics}
			{empty}
			payoutsReachable={true}
			canExport={data.plans.length > 0}
			exportHref="?/exportCsv"
			mobilePrimaryLabel="Apply to sell"
			mobilePrimaryHref="/account/partnership"
		>
			{#snippet headerActions()}
				<a class="c-btn-primary c-btn-sm min-h-11 px-4" href="/account/partnership">Apply to sell</a>
			{/snippet}
			{#snippet children()}
				<p class="text-lg text-ink-muted">{hero?.body ?? 'Open your shop on Myanmar’s marketplace.'}</p>
				<p class="text-sm text-ink-muted">
					Compare with shopper plans on <a class="text-brand" href="/plan">/plan</a>.
				</p>
				<section id="sell-plans" class="mt-8 grid gap-4 md:grid-cols-2">
					{#each data.plans as plan (plan.id)}
						<article class="c-card flex flex-col p-6">
							<h2 class="text-xl font-bold text-ink">{plan.name}</h2>
							{#if plan.tagline}<p class="mt-1 text-sm text-ink-muted">{plan.tagline}</p>{/if}
							<p class="mt-4 text-2xl font-bold text-ink">
								{#if plan.monthlyFeeCents === 0}Free{:else}${(plan.monthlyFeeCents / 100).toFixed(2)}<span
										class="text-sm font-normal text-ink-muted">/mo</span
									>{/if}
							</p>
							<ul class="mt-4 flex-1 space-y-2 text-sm">
								{#each plan.features as feature (feature)}
									<li class="flex gap-2"><span class="text-brand">✓</span>{feature}</li>
								{/each}
							</ul>
							<a class="c-btn-primary mt-6 min-h-11 w-full justify-center" href="/account/partnership?plan={plan.slug}"
								>Apply for {plan.name}</a
							>
						</article>
					{/each}
				</section>
			{/snippet}
		</SellerUxShell>
	</div>
</StorefrontPageShell>