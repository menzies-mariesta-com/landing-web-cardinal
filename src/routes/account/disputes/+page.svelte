<script lang="ts">
	import AccountUxShell from '#lib/components/account/AccountUxShell.svelte';
	import { accountUxImplementedForPath } from '#lib/account/ux-route-registry.ts';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
</script>

<AccountUxShell route="/account/disputes" a11yRoute="/account/disputes" implemented={accountUxImplementedForPath('/account/disputes')}>
	<h2 class="text-lg font-bold text-ink">Marketplace disputes</h2>
	<p class="mt-1 text-sm text-ink-muted">Issues with orders fulfilled by third-party sellers.</p>
	{#if form?.message}<p class="mt-2 text-sm text-red-600">{form.message}</p>{/if}

	<form method="post" action="?/open" class="c-card mt-6 space-y-3 p-5">
		<h3 class="text-sm font-bold text-ink">Open a dispute</h3>
		<input class="c-input" name="orderId" type="number" placeholder="Order ID" required />
		<input class="c-input" name="organizationId" type="number" placeholder="Seller organization ID" required />
		<input class="c-input" name="subject" placeholder="Subject" required />
		<textarea class="c-input min-h-24 w-full" name="body" placeholder="What went wrong?" required></textarea>
		<button class="c-btn-primary c-btn-sm" type="submit">Submit</button>
		<p class="text-xs text-ink-muted">
			Find the seller org ID on the order receipt or product page “Sold by” link.
		</p>
	</form>

	<ul class="mt-8 space-y-4">
		{#each data.disputes as d (d.id)}
			<li class="c-card p-4 text-sm">
				<p class="font-medium text-ink">{d.subject}</p>
				<p class="text-xs text-ink-muted">Order #{d.orderId} · {d.status}</p>
				<p class="mt-2 text-ink-muted">{d.body}</p>
				{#if d.sellerReply}
					<p class="mt-3 rounded-sm bg-surface-muted p-3 text-ink">
						<strong>Seller:</strong> {d.sellerReply}
					</p>
				{/if}
			</li>
		{:else}
			<li class="text-sm text-ink-muted">No disputes yet.</li>
		{/each}
	</ul>
</AccountUxShell>