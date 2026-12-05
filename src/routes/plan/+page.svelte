<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<StorefrontPageShell uxsRoute="/plan">
	<div class="c-container max-w-4xl space-y-12 py-10">
		<header class="space-y-2 text-center">
			<h1 class="text-3xl font-bold text-ink">Choose your Cardinal plan</h1>
			<p class="text-ink-muted">
				Shop with a consumer membership or sell on the marketplace. Plans you publish in admin appear here
				when active.
			</p>
		</header>

		<section aria-labelledby="consumer-plans-heading" class="space-y-4">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<div>
					<h2 id="consumer-plans-heading" class="text-xl font-bold text-ink">Shopper plans</h2>
					<p class="text-sm text-ink-muted">Member savings apply automatically at checkout.</p>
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
									${(month.amountCents / 100).toFixed(2)}<span class="text-sm font-normal text-ink-muted"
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

		<section aria-labelledby="seller-plans-heading" class="space-y-4 border-t border-border pt-10">
			<div class="flex flex-wrap items-end justify-between gap-2">
				<div>
					<h2 id="seller-plans-heading" class="text-xl font-bold text-ink">Seller plans</h2>
					<p class="text-sm text-ink-muted">Apply, get approved, then pay for dashboard features.</p>
				</div>
				<a class="c-btn-secondary c-btn-sm" href="/sell">Seller overview</a>
			</div>
			{#if data.sellerPlans.length === 0}
				<p class="text-sm text-ink-muted">No seller plans published yet.</p>
			{:else}
				<ul class="grid gap-4 md:grid-cols-2">
					{#each data.sellerPlans as plan (plan.id)}
						<li class="c-card flex flex-col p-5">
							<h3 class="font-bold text-ink">{plan.name}</h3>
							{#if plan.tagline}<p class="mt-1 text-sm text-ink-muted">{plan.tagline}</p>{/if}
							<p class="mt-3 text-2xl font-bold">
								{#if plan.monthlyFeeCents === 0}
									Free
								{:else}
									${(plan.monthlyFeeCents / 100).toFixed(2)}<span class="text-sm font-normal text-ink-muted"
										>/mo</span
									>
								{/if}
							</p>
							<a
								class="c-btn-primary mt-4 min-h-11 w-full justify-center"
								href="/account/partnership?plan={plan.slug}"
							>
								Apply for {plan.name}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
</StorefrontPageShell>