<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import {
		buildPlanComparisonRows,
		formatRenewalInTimezone,
		prorationHint
	} from '#lib/domain/membership-pricing-ux.ts';
	import { formatMoney } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data, form: rawForm }: PageProps = $props();
	const form = $derived(rawForm ?? undefined);
	const chosenPlanSlug = $derived(
		data.selectedPlanSlug && data.sellerPlans.some((p) => p.slug === data.selectedPlanSlug)
			? data.selectedPlanSlug
			: (data.sellerPlans.find((p) => p.id === data.application?.planId)?.slug ??
				data.sellerPlans[0]?.slug ??
				'')
	);
	const applicationOpen = $derived(
		!data.application || data.application.status === 'draft'
	);
	let billingInterval = $state<'month' | 'year'>('month');

	function priceForPlan(planId: number) {
		return data.plans
			.find((p) => p.id === planId)
			?.prices.find((pr) => pr.interval === billingInterval);
	}

	function yearlySavingsPercent(plan: (typeof data.plans)[0]) {
		const month = plan.prices.find((p) => p.interval === 'month');
		const year = plan.prices.find((p) => p.interval === 'year');
		if (!month || !year || month.amountCents <= 0) return null;
		const annualizedMonth = month.amountCents * 12;
		if (annualizedMonth <= year.amountCents) return null;
		return Math.round(((annualizedMonth - year.amountCents) / annualizedMonth) * 100);
	}

	const compareRows = $derived(
		buildPlanComparisonRows(
			data.plans.map((p) => ({
				id: p.id,
				name: p.name,
				percentOffBps: p.percentOffBps,
				freeShipping: p.freeShipping
			}))
		)
	);

	const renewalLabel = $derived(
		data.renewalIso ? formatRenewalInTimezone(data.renewalIso, data.timeZone) : null
	);
</script>

<StorefrontPageShell uxsRoute="/pricing">
	<div class="c-container max-w-4xl space-y-10 py-10">
		<header class="space-y-3 text-center">
			<p class="text-sm font-semibold tracking-wide text-brand">
				Consumer plans · <a class="underline" href="/plan">All plans</a>
			</p>
			<h1 class="text-3xl font-bold leading-tight text-ink">Member pricing on every order</h1>
			<p class="text-lg leading-relaxed text-ink-muted">
				Subscribe for automatic savings at checkout. Cancel anytime before your renewal date — no hidden
				fees or pre-checked add-ons.
			</p>
			{#if data.entitled && renewalLabel}
				<p class="text-sm text-green-800">
					Active membership · renews {renewalLabel} ({data.timeZone})
				</p>
			{:else if data.entitled}
				<p class="text-sm text-green-700">You have an active membership.</p>
			{/if}
			{#if prorationHint(false)}
				<p class="text-xs text-ink-muted">{prorationHint(false)}</p>
			{/if}
			<div class="inline-flex rounded-lg border border-border p-1" role="group" aria-label="Billing period">
				<button
					type="button"
					class="min-h-11 rounded-md px-4 py-2 text-sm font-medium {billingInterval === 'month'
						? 'bg-brand text-white'
						: 'text-ink-muted'}"
					aria-pressed={billingInterval === 'month'}
					onclick={() => (billingInterval = 'month')}
				>
					Monthly
				</button>
				<button
					type="button"
					class="min-h-11 rounded-md px-4 py-2 text-sm font-medium {billingInterval === 'year'
						? 'bg-brand text-white'
						: 'text-ink-muted'}"
					aria-pressed={billingInterval === 'year'}
					onclick={() => (billingInterval = 'year')}
				>
					Yearly
				</button>
			</div>
		</header>

		<section class="grid gap-4 md:grid-cols-2">
			{#each data.plans as plan (plan.id)}
				{@const price = priceForPlan(plan.id)}
				{@const savings = yearlySavingsPercent(plan)}
				<article
					class="c-card motion-safe:transition-shadow motion-safe:duration-300 flex flex-col p-6 {plan.highlight
						? 'ring-2 ring-brand'
						: ''}"
				>
					<h2 class="text-xl font-bold text-ink">{plan.name}</h2>
					{#if plan.tagline}
						<p class="mt-1 text-sm leading-relaxed text-ink-muted">{plan.tagline}</p>
					{/if}
					{#if price}
						<p class="mt-4 text-3xl font-bold tabular-nums text-ink">
							{formatMoney(price.amountCents, 'USD')}
							<span class="text-base font-normal text-ink-muted"
								>/{billingInterval === 'year' ? 'yr' : 'mo'}</span
							>
						</p>
						{#if billingInterval === 'year' && savings}
							<p class="text-xs font-medium text-green-700">Save {savings}% vs paying monthly</p>
						{/if}
					{/if}
					<p class="text-xs text-ink-muted">
						{(plan.percentOffBps / 100).toFixed(0)}% off eligible orders
						{#if plan.freeShipping} · Free shipping perk{/if}
					</p>
					<ul class="mt-4 flex-1 space-y-1 text-sm text-ink-muted">
						{#each plan.benefits as benefit (benefit)}
							<li>{benefit}</li>
						{/each}
					</ul>
					{#if price}
						<a
							class="c-btn-primary mt-6 min-h-11 w-full justify-center motion-safe:transition-transform motion-safe:active:scale-[0.98]"
							href={data.entitled
								? '/account/membership'
								: `/account/membership/subscribe?price=${price.id}`}
						>
							{data.entitled ? 'Manage membership' : `Purchase ${plan.name}`}
						</a>
					{/if}
					{#if data.entitled && data.stripePortalAvailable}
						<a class="mt-2 text-center text-xs text-brand underline" href="/account/membership">
							Update payment method (Stripe portal)
						</a>
					{/if}
				</article>
			{/each}
		</section>

		<section class="overflow-x-auto" aria-labelledby="plan-compare-title">
			<h2 id="plan-compare-title" class="text-lg font-bold text-ink">Compare plans</h2>
			<table class="mt-4 w-full min-w-[28rem] border-collapse text-sm">
				<thead>
					<tr>
						<th class="border-b border-border py-2 text-left font-medium text-ink-muted">Benefit</th>
						{#each data.plans as plan (plan.id)}
							<th class="border-b border-border py-2 text-left font-medium text-ink">{plan.name}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each compareRows as row (row.id)}
						<tr>
							<td class="border-b border-border py-2 text-ink-muted">{row.label}</td>
							{#each data.plans as plan (plan.id)}
								<td class="border-b border-border py-2 text-ink">
									{#if typeof row.values[String(plan.id)] === 'boolean'}
										{row.values[String(plan.id)] ? 'Yes' : '—'}
									{:else}
										{row.values[String(plan.id)]}
									{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</section>

		<section class="c-card space-y-2 p-5 text-sm text-ink-muted">
			<h2 class="font-bold text-ink">Plain-language policies</h2>
			<p>Pause or cancel from your account before renewal — order history stays with you.</p>
			<p>Gift and family plans are on our roadmap; we will never enable them without clear opt-in.</p>
			<p>
				Member savings apply in your checkout currency; streaks and benefits persist when you switch USD/MMK
				display.
			</p>
		</section>

		<section id="seller" class="space-y-6 border-t border-border pt-10" aria-labelledby="seller-plans-heading">
			<header class="space-y-2 text-center">
				<h2 id="seller-plans-heading" class="text-2xl font-bold text-ink">Sell on Cardinal</h2>
				<p class="text-ink-muted">Pick a plan, then send your shop details. The Cardinal team reviews it.</p>
			</header>

			{#if data.sellerPlans.length === 0}
				<p class="text-center text-sm text-ink-muted">No seller plans published yet.</p>
			{:else}
				<div class="grid gap-4 md:grid-cols-2">
					{#each data.sellerPlans as plan (plan.id)}
						<article class="c-card flex flex-col p-6">
							<h3 class="text-xl font-bold text-ink">{plan.name}</h3>
							{#if plan.tagline}<p class="mt-1 text-sm text-ink-muted">{plan.tagline}</p>{/if}
							<p class="mt-4 text-3xl font-bold tabular-nums text-ink">
								{#if plan.monthlyFeeCents === 0}
									Free
								{:else}
									{formatMoney(plan.monthlyFeeCents, 'USD')}<span class="text-base font-normal text-ink-muted"
										>/mo</span
									>
								{/if}
							</p>
							<ul class="mt-4 flex-1 space-y-1 text-sm text-ink-muted">
								{#each plan.features ?? [] as feature (feature)}
									<li>{feature}</li>
								{/each}
							</ul>
						</article>
					{/each}
				</div>

				{#if data.application?.status === 'approved'}
					<div class="c-card space-y-3 p-5">
						<p class="font-medium text-ink">You’re approved to sell.</p>
						{#if data.sellerShopStatus === 'active'}
							<a class="c-btn-primary min-h-11 inline-flex items-center" href="/seller">Open seller dashboard</a>
						{:else}
							<form method="post" action="?/continueSetup">
								<button class="c-btn-primary min-h-11" type="submit">Create your shop</button>
							</form>
						{/if}
					</div>
				{:else if data.application?.status === 'rejected'}
					<p class="text-sm text-ink-muted">Application not approved. Contact support to reapply.</p>
				{:else if data.application && !applicationOpen}
					<p class="text-sm text-ink-muted">Your application is with the Cardinal team.</p>
				{:else if !data.signedIn}
					<p class="text-center text-sm text-ink-muted">
						<a class="c-btn-primary min-h-11 inline-flex items-center" href="/login?redirect=%2Fpricing%23seller"
							>Sign in to apply</a
						>
					</p>
				{:else}
					<form id="seller-apply" method="post" action="?/apply" class="c-card grid gap-4 p-5 md:grid-cols-2">
						{#if form?.message}<p class="md:col-span-2 text-sm text-red-600" role="alert">{form.message}</p>{/if}
						<label class="md:col-span-2 text-xs font-medium text-ink-muted">
							Plan
							<select class="c-select mt-1" name="planSlug" required>
								{#each data.sellerPlans as plan (plan.id)}
									<option value={plan.slug} selected={plan.slug === chosenPlanSlug}>{plan.name}</option>
								{/each}
							</select>
						</label>
						<label class="text-xs font-medium text-ink-muted">
							Business name
							<input
								class="c-input mt-1"
								name="businessName"
								value={data.application?.businessName ?? ''}
								required
							/>
						</label>
						<label class="text-xs font-medium text-ink-muted">
							Contact phone
							<input class="c-input mt-1" name="contactPhone" value={data.application?.contactPhone ?? ''} />
						</label>
						<label class="md:col-span-2 text-xs font-medium text-ink-muted">
							Categories
							<input
								class="c-input mt-1"
								name="intendedCategories"
								value={data.application?.intendedCategories ?? ''}
							/>
						</label>
						<label class="md:col-span-2 text-xs font-medium text-ink-muted">
							Payout notes
							<textarea class="c-input mt-1" name="payoutNotes" rows="2">{data.application?.payoutNotes ?? ''}</textarea>
						</label>
						<div class="md:col-span-2">
							<button class="c-btn-primary min-h-11" type="submit">Submit application</button>
						</div>
					</form>
				{/if}
			{/if}
		</section>
	</div>
</StorefrontPageShell>