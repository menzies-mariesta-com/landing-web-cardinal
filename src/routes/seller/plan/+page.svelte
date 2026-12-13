<script lang="ts">
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import { formatMoney } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data, form: rawForm }: PageProps = $props();
	const form = $derived(rawForm ?? undefined);

	const reasonCopy = $derived(
		data.billingReason === 'expired'
			? 'Your seller plan subscription has expired. Purchase again to restore dashboard access.'
			: data.billingReason === 'pay_required'
				? 'Complete payment for your approved seller plan to unlock dashboard features.'
				: null
	);
</script>

<SellerUxShell
	title="Seller plan billing"
	subtitle={data.plan ? data.plan.name : 'No seller plan assigned'}
	healthLabel="Billing"
	loading={false}
	health={{ score: data.entitled ? 100 : 40, summary: data.entitled ? 'Plan active' : 'Payment required' }}
	metrics={[]}
	empty={null}
	payoutsReachable={true}
	canExport={false}
	mobilePrimaryLabel={data.block ? 'Purchase plan' : 'Back to dashboard'}
	mobilePrimaryHref={data.block ? '#seller-plan-pay' : '/seller'}
>
	{#snippet children()}
		{#if data.subscribed}
			<p class="mb-4 text-sm text-green-800">Payment recorded. Your seller plan is now active.</p>
		{/if}
		{#if form?.message}
			<p class="mb-4 text-sm text-red-600" role="alert">{form.message}</p>
		{/if}
		{#if reasonCopy}
			<p class="mb-4 text-sm text-ink-muted">{reasonCopy}</p>
		{/if}
		{#if data.plan}
			<article class="c-card space-y-3 p-6">
				<h2 class="text-lg font-bold text-ink">{data.plan.name}</h2>
				{#if data.plan.tagline}<p class="text-sm text-ink-muted">{data.plan.tagline}</p>{/if}
				<p class="text-2xl font-bold text-ink">
					{#if data.plan.monthlyFeeCents === 0}
						Free
					{:else}
						{formatMoney(data.plan.monthlyFeeCents, 'USD')}<span class="text-sm font-normal text-ink-muted"
							>/mo</span
						>
					{/if}
				</p>
				<ul class="text-sm text-ink-muted">
					{#each data.plan.features as feature (feature)}
						<li>{feature}</li>
					{/each}
				</ul>
				<p class="text-xs text-ink-muted">
					Dashboard access follows your plan’s configured permissions after billing is active.
				</p>
				{#if data.block === 'pay_required' || data.block === 'expired'}
					{#if !data.isOwner}
						<p class="text-sm text-ink-muted">Only the shop owner can purchase or renew this plan.</p>
					{:else if data.checkoutConfigured === false}
						<p class="text-sm text-amber-800" role="status">
							Online checkout is not configured. Ask support to enable Stripe or dev billing for seller plans.
						</p>
					{:else}
						<form id="seller-plan-pay" method="post" action="?/checkout" class="pt-2">
							<button class="c-btn-primary min-h-11 w-full justify-center sm:w-auto" type="submit">
								Purchase {data.plan.name}
							</button>
						</form>
					{/if}
					<p class="text-xs text-ink-muted">
						Apply and admin approval must be complete before payment unlocks the seller dashboard.
					</p>
				{:else if data.entitled}
					<p class="text-sm text-green-800">Your seller plan is active.</p>
					<a class="c-btn-secondary c-btn-sm mt-2 inline-flex" href="/seller">Open seller dashboard</a>
				{/if}
			</article>
		{:else}
			<p class="text-sm text-ink-muted">
				Complete your <a class="text-brand" href="/pricing#seller">seller application</a> and pick a
				plan first.
			</p>
		{/if}
	{/snippet}
</SellerUxShell>