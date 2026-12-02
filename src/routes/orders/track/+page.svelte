<script lang="ts">
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
	import OrderPaymentBadges from '#lib/components/account/OrderPaymentBadges.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	const lookup = $derived(form && 'lookup' in form ? form.lookup : null);
	const rateLimitMessage = $derived(
		form && 'rateLimited' in form && form.rateLimited ? form.message : null
	);
</script>

<AuthFlowShell
	route="/orders/track"
	title="Track your order"
	lead="Guest checkout? Enter the email and order number from your confirmation."
	{rateLimitMessage}
>
	<form method="post" action="?/lookup" class="space-y-4">
		{#if form?.message && !rateLimitMessage}
			<p class="text-sm text-red-600" role="alert">{form.message}</p>
		{/if}
		<label class="block text-xs font-medium text-ink-muted">
			Email
			<input class="c-input mt-1" name="email" type="email" required autocomplete="email" />
		</label>
		<label class="block text-xs font-medium text-ink-muted">
			Order number
			<input class="c-input mt-1 font-mono" name="orderNumber" required placeholder="CDL-..." />
		</label>
		<button class="c-btn-primary w-full" type="submit">Look up order</button>
	</form>

	{#if lookup}
		<section class="mt-6 space-y-4 border-t border-border pt-6 text-sm">
			<p class="font-mono font-semibold text-ink">{lookup.orderNumber}</p>
			<OrderPaymentBadges orderStatus={lookup.status} paymentStatus={lookup.paymentStatus} />
			<p class="text-ink-muted">Placed {new Date(lookup.placedAt).toLocaleString()}</p>
			<p class="font-medium">Total: <Price cents={lookup.totalCents} /></p>
			<ul class="space-y-2">
				{#each lookup.lines as line, i (i)}
					<li>
						{line.title} × {line.qty}
						{#if line.shippedQty > 0}
							<span class="text-xs text-green-700">({line.shippedQty} shipped)</span>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</AuthFlowShell>