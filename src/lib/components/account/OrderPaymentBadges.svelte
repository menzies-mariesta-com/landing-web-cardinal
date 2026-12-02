<script lang="ts">
	import {
		badgeToneClasses,
		orderStatusPresentation,
		paymentStatusPresentation
	} from '#lib/account/order-badges.ts';

	let {
		orderStatus,
		paymentStatus
	}: {
		orderStatus: string;
		paymentStatus?: string | null;
	} = $props();

	const order = $derived(orderStatusPresentation(orderStatus));
	const payment = $derived(paymentStatus ? paymentStatusPresentation(paymentStatus) : null);
</script>

<div class="flex flex-wrap items-center gap-2" data-uxa-feature="status-badges">
	<span class="c-badge border font-medium capitalize {badgeToneClasses[order.tone]}" title="Order status">
		<span class="sr-only">Order status: </span>
		{order.label}
	</span>
	{#if payment}
		<span class="c-badge border font-medium {badgeToneClasses[payment.tone]}" title="Payment status">
			<span class="sr-only">Payment status: </span>
			{payment.label}
		</span>
	{/if}
</div>