<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import ListPaginator from '#lib/components/account/ListPaginator.svelte';
	import OrderPaymentBadges from '#lib/components/account/OrderPaymentBadges.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div>
	<InnovationUxMarkers theme="order-tracking-map" />
	<h2 class="text-lg font-bold text-ink">Your orders</h2>
	<p class="mt-1 text-sm text-ink-muted">Track shipments, reorder, and request returns.</p>
	<div class="mt-4 space-y-3">
		{#each data.orders as order (order.id)}
			<a href={`/account/orders/${order.id}`} class="c-card block p-4 no-underline hover:shadow-md">
				<div class="flex flex-wrap items-center justify-between gap-2 text-sm">
					<span class="font-mono text-ink">{order.orderNumber}</span>
					<OrderPaymentBadges orderStatus={order.status} paymentStatus={order.paymentStatus} />
				</div>
				<div class="mt-2 flex justify-between text-xs text-ink-muted">
					<span>{new Date(order.placedAt).toLocaleDateString()}</span>
					<Price cents={order.totalCents} />
				</div>
			</a>
		{:else}
			<p class="text-ink-muted">No orders yet.</p>
		{/each}
	</div>
	<ListPaginator page={data.page} pageSize={data.pageSize} total={data.totalOrders} basePath="/account/orders" />
</div>