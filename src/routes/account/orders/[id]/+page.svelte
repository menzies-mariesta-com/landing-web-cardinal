<script lang="ts">
	import ListPaginator from '#lib/components/account/ListPaginator.svelte';
	import OrderPaymentBadges from '#lib/components/account/OrderPaymentBadges.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { slicePage } from '#lib/account/pagination.ts';
	import { page } from '$app/state';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	const o = $derived(data.detail?.order);

	const linePage = $derived(Number.parseInt(page.url.searchParams.get('lines') ?? '1', 10) || 1);
	const linePack = $derived(
		data.detail ? slicePage(data.detail.lines, linePage, 8) : { slice: [], total: 0, page: 1, pageSize: 8 }
	);
</script>

{#if o && data.detail}
	<div>
		<h2 class="text-lg font-bold text-ink">Order {o.orderNumber}</h2>
		<div class="mt-2">
			<OrderPaymentBadges orderStatus={o.status} paymentStatus={o.paymentStatus} />
		</div>
		<ul class="c-card mt-6 divide-y divide-border">
			{#each linePack.slice as line (line.id)}
				<li class="flex justify-between p-4 text-sm">
					<span class="text-ink">{line.titleSnapshot} × {line.qty}</span>
					<Price cents={line.unitPriceCents * line.qty} />
				</li>
			{/each}
		</ul>
		{#if linePack.total > linePack.pageSize}
			<ListPaginator
				page={linePack.page}
				pageSize={linePack.pageSize}
				total={linePack.total}
				basePath={`/account/orders/${o.id}`}
				pageParam="lines"
			/>
		{/if}
		<dl class="mt-4 space-y-1 text-sm">
			<div class="flex justify-between">
				<dt class="text-ink-muted">Subtotal</dt>
				<dd><Price cents={o.subtotalCents} /></dd>
			</div>
			{#if o.discountCents > 0}
				<div class="flex justify-between text-green-700">
					<dt>Member / promo savings</dt>
					<dd>−<Price cents={o.discountCents} /></dd>
				</div>
			{/if}
			{#if o.shippingCents > 0}
				<div class="flex justify-between">
					<dt class="text-ink-muted">Shipping</dt>
					<dd><Price cents={o.shippingCents} /></dd>
				</div>
			{/if}
			<div class="flex justify-between border-t border-border pt-2 text-lg font-bold text-ink">
				<dt>Total</dt>
				<dd><Price cents={o.totalCents} /></dd>
			</div>
		</dl>
		<p class="mt-4 text-xs text-ink-muted">
			Store returns: {data.returnPolicy.windowDays} days from delivery.
			<a class="text-brand" href="/returns">Full policy &amp; lifetime labor warranty</a>
		</p>
		{#if data.detail.shipments?.length}
			<div class="c-card mt-6 p-4">
				<h3 class="text-sm font-semibold text-ink">Shipments</h3>
				<ul class="mt-3 space-y-3 text-sm">
					{#each data.detail.shipments as sh (sh.id)}
						<li class="border-b border-border pb-3 last:border-0 last:pb-0">
							<p class="font-medium text-ink">{sh.label ?? 'Shipment'}</p>
							{#if sh.carrier || sh.trackingNumber}
								<p class="mt-1 text-ink-muted">
									{sh.carrier ?? 'Carrier'} · {sh.trackingNumber ?? '—'}
								</p>
							{/if}
							{#if sh.trackingUrl}
								<a
									class="c-btn-primary c-btn-sm mt-2 inline-flex no-underline"
									href={sh.trackingUrl}
									target="_blank"
									rel="noopener noreferrer"
								>
									Track package
								</a>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<div class="mt-4 flex flex-wrap gap-2">
			<a class="c-btn-secondary c-btn-sm inline-flex no-underline" href="/account/orders/{o.id}/print/receipt">
				Print receipt
			</a>
			<a class="c-btn-secondary c-btn-sm inline-flex no-underline" href="/account/orders/{o.id}/print/invoice">
				Download invoice
			</a>
			<form method="post" action="/account/orders/{o.id}/reorder">
				<button class="c-btn-secondary c-btn-sm" type="submit">Buy again</button>
			</form>
			{#if (o.status === 'delivered' || o.status === 'completed') && data.returnPolicy.canRequestStoreReturn}
				<form method="post" action="/account/orders/{o.id}/return" class="flex gap-2">
					<input class="c-input c-btn-sm !py-1" name="reason" placeholder="Return reason" required />
					<button class="c-btn-secondary c-btn-sm" type="submit">Request return</button>
				</form>
			{:else if data.returnPolicy.blockReason}
				<p class="text-xs text-ink-muted">{data.returnPolicy.blockReason}</p>
			{/if}
		</div>
	</div>
{/if}