<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import { formatMoney } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<StorefrontPageShell uxsRoute="/plan">
	<div class="c-container max-w-4xl space-y-12 py-10">
		<header class="space-y-2 text-center">
			<h1 class="text-3xl font-bold text-ink">Shopper plans</h1>
			<p class="text-ink-muted">Member savings apply automatically at checkout.</p>
		</header>

		<section aria-labelledby="consumer-plans-heading" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<div>
					<h2 id="consumer-plans-heading" class="text-xl font-bold text-ink">Membership</h2>
					<p class="text-sm text-ink-muted">Compare prices, then subscribe from pricing.</p>
				</div>
				<a class="c-btn-secondary c-btn-sm" href="/pricing">Full pricing page</a>
			</div>
			{#if data.consumerPlans.length === 0}
				<p class="text-sm text-ink-muted">No consumer plans published yet.</p>
			{:else}
				<ul class="grid gap-4 md:grid-cols-2">
					{#each data.consumerPlans as plan (plan.id)}
						{@const month = plan.prices.find((p) => p.interval === 'month')}
						<li class="c-card flex flex-col p-5">
							<h3 class="font-bold text-ink">{plan.name}</h3>
							{#if plan.tagline}<p class="mt-1 text-sm text-ink-muted">{plan.tagline}</p>{/if}
							{#if month}
								<p class="mt-3 text-2xl font-bold tabular-nums">
									{formatMoney(month.amountCents, 'USD')}<span class="text-sm font-normal text-ink-muted"
										>/mo</span
									>
								</p>
							{/if}
							<a
								class="c-btn-primary mt-4 min-h-11 w-full justify-center"
								href={month ? `/account/membership/subscribe?price=${month.id}` : '/pricing'}
							>
								Purchase {plan.name}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
</StorefrontPageShell>
