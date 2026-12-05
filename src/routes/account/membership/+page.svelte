<script lang="ts">
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<div class="space-y-6">
	<h1 class="text-2xl font-bold text-ink">Membership</h1>

	{#if data.subscribed || form?.canceled}
		<p class="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800" role="status">
			{form?.canceled ? 'Membership will end at the close of your billing period.' : 'Welcome to member pricing!'}
		</p>
	{/if}

	{#if data.entitled && data.subscription && data.plan}
		<section class="c-card space-y-3 p-6">
			<h2 class="font-bold text-ink">{data.plan.name}</h2>
			<p class="text-sm text-ink-muted">
				Active through {new Date(data.subscription.currentPeriodEnd).toLocaleDateString()}
			</p>
			<p class="text-sm">
				{(data.plan.percentOffBps / 100).toFixed(0)}% member discount applies automatically at checkout.
			</p>
			{#if data.subscription.cancelAtPeriodEnd}
				<p class="text-sm text-amber-800">Cancels at period end.</p>
			{/if}
			<div class="flex flex-wrap gap-2 pt-2">
				{#if data.subscription.stripeCustomerId && data.stripeAvailable}
					<form method="post" action="?/portal">
						<button type="submit" class="c-btn-secondary c-btn-sm">Manage billing</button>
					</form>
				{/if}
				{#if !data.subscription.cancelAtPeriodEnd}
					<form method="post" action="?/cancel">
						<input type="hidden" name="subscriptionId" value={data.subscription.id} />
						<button type="submit" class="c-btn-ghost c-btn-sm text-ink-muted">Cancel at period end</button>
					</form>
				{/if}
			</div>
		</section>
	{:else}
		<section class="c-card space-y-3 p-6">
			<p class="text-ink-muted">You do not have an active membership.</p>
			<a class="c-btn-primary c-btn-sm w-fit" href="/pricing">View consumer plans</a>
		</section>
	{/if}

	<p class="text-sm text-ink-muted">
		<a class="text-brand" href="/sell">Seller plans</a> are separate from shopper membership.
	</p>
</div>