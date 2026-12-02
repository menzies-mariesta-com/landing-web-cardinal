<script lang="ts">
	import BarcodeBlock from '#lib/components/print/BarcodeBlock.svelte';
	import { formatAddressLines } from '#lib/print/address.ts';
	import { formatOrderMoney } from '#lib/print/money.ts';
	import type { PrintDocumentId, PrintProfileId } from '#lib/print/registry.ts';
	import type { OrderPrintPayload } from '#lib/server/print/order-context.ts';

	interface Props {
		docId: PrintDocumentId;
		profileId: PrintProfileId;
		data: OrderPrintPayload;
	}

	let { docId, profileId, data }: Props = $props();

	const sortedLines = $derived(
		[...data.lines].sort((a, b) => a.skuSnapshot.localeCompare(b.skuSnapshot))
	);
	const addrLines = $derived(formatAddressLines(data.shippingAddress));
	const showPrices = $derived(docId === 'order-receipt' || docId === 'invoice');
	const headerLabel = $derived(
		docId === 'invoice' ? 'INVOICE' : docId === 'packing-slip' ? 'PACKING SLIP' : 'RECEIPT'
	);

	function lineTotal(line: (typeof data.lines)[0]) {
		return formatOrderMoney(line.unitPriceCents * line.qty, data.order.currency);
	}
</script>

<header class="doc-head">
	<p class="store">{data.storeName}</p>
	<p class="doc-type">{headerLabel}</p>
	<p class="order-no">
		Order <strong>{data.order.orderNumber}</strong>
	</p>
	{#if docId !== 'shipping-label'}
		<p class="meta">
			{new Date(data.order.placedAt).toLocaleString()} · {data.order.status} · {data.order.paymentMethod}
		</p>
	{/if}
	{#if docId === 'order-receipt' || docId === 'invoice'}
		<BarcodeBlock value={data.order.orderNumber} height={profileId === 'thermal-80' ? 28 : 40} />
	{/if}
</header>

{#if docId === 'shipping-label'}
	<section class="ship-label">
		<p class="ship-from">From: {data.storeName}</p>
		<p class="ship-to-label">Ship to</p>
		<ul class="addr-block">
			{#each addrLines as line}
				<li>{line}</li>
			{/each}
		</ul>
		{#if data.shipment?.trackingNumber}
			<p class="tracking">Tracking: {data.shipment.carrier ?? ''} {data.shipment.trackingNumber}</p>
		{/if}
		<BarcodeBlock value={data.order.orderNumber} height={48} />
	</section>
{:else if docId === 'pick-list'}
	<table class="print-table">
		<thead>
			<tr>
				<th>SKU</th>
				<th>Item</th>
				<th class="num">Pick qty</th>
				<th>Picked</th>
			</tr>
		</thead>
		<tbody>
			{#each sortedLines as line (line.id)}
				<tr>
					<td class="mono">{line.skuSnapshot}</td>
					<td>{line.titleSnapshot}</td>
					<td class="num">{line.qty}</td>
					<td class="check">□</td>
				</tr>
			{/each}
		</tbody>
	</table>
{:else}
	<section class="ship-block">
		<h2 class="section-title">Ship to</h2>
		<ul class="addr">
			{#each addrLines as line}
				<li>{line}</li>
			{/each}
		</ul>
	</section>

	<table class="print-table">
		<thead>
			<tr>
				{#if docId === 'packing-slip'}
					<th class="check-col">✓</th>
				{/if}
				<th>Item</th>
				<th>SKU</th>
				<th class="num">Qty</th>
				{#if showPrices}
					<th class="num">Total</th>
				{/if}
			</tr>
		</thead>
		<tbody>
			{#each data.lines as line (line.id)}
				<tr>
					{#if docId === 'packing-slip'}
						<td class="check-col">□</td>
					{/if}
					<td>{line.titleSnapshot}</td>
					<td class="mono">{line.skuSnapshot}</td>
					<td class="num">{line.qty}</td>
					{#if showPrices}
						<td class="num">{lineTotal(line)}</td>
					{/if}
				</tr>
			{/each}
		</tbody>
	</table>

	{#if showPrices}
		<dl class="totals">
			<div>
				<dt>Subtotal</dt>
				<dd>{formatOrderMoney(data.order.subtotalCents, data.order.currency)}</dd>
			</div>
			<div>
				<dt>Shipping</dt>
				<dd>{formatOrderMoney(data.order.shippingCents, data.order.currency)}</dd>
			</div>
			<div>
				<dt>Discount</dt>
				<dd>−{formatOrderMoney(data.order.discountCents, data.order.currency)}</dd>
			</div>
			{#if data.order.taxCents > 0}
				<div>
					<dt>Tax</dt>
					<dd>{formatOrderMoney(data.order.taxCents, data.order.currency)}</dd>
				</div>
			{/if}
			<div class="grand">
				<dt>Total</dt>
				<dd>{formatOrderMoney(data.order.totalCents, data.order.currency)}</dd>
			</div>
		</dl>
		<p class="fine">Payment status: {data.order.paymentStatus.replaceAll('_', ' ')}</p>
	{/if}
{/if}

{#if docId === 'packing-slip' && data.shipment?.trackingNumber}
	<p class="fine tracking">Tracking: {data.shipment.carrier ?? '—'} · {data.shipment.trackingNumber}</p>
{/if}

<style>
	.store {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 700;
	}
	.doc-type {
		margin: 0.25rem 0 0;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #565959;
	}
	.order-no {
		margin: 0.5rem 0 0;
		font-size: 0.95rem;
	}
	.meta,
	.fine {
		margin: 0.35rem 0 0;
		font-size: 0.75rem;
		color: #565959;
	}
	.doc-head {
		margin-bottom: 1rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid #d5d9d9;
	}
	.section-title {
		margin: 0 0 0.25rem;
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.addr,
	.addr-block {
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
	}
	.ship-block {
		margin-bottom: 1rem;
	}
	.print-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
	}
	.print-table th,
	.print-table td {
		border-bottom: 1px solid #d5d9d9;
		padding: 0.35rem 0.25rem;
		text-align: left;
		vertical-align: top;
	}
	.print-table th {
		font-weight: 600;
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.num {
		text-align: right;
		white-space: nowrap;
	}
	.mono {
		font-family: ui-monospace, monospace;
		font-size: 0.75rem;
	}
	.check-col,
	.check {
		width: 1.5rem;
		text-align: center;
	}
	.totals {
		margin: 1rem 0 0;
		display: grid;
		gap: 0.25rem;
		max-width: 14rem;
		margin-left: auto;
		font-size: 0.8rem;
	}
	.totals div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.totals .grand {
		margin-top: 0.35rem;
		padding-top: 0.35rem;
		border-top: 1px solid #0f1111;
		font-weight: 700;
	}
	.ship-label .ship-to-label {
		margin: 1rem 0 0.25rem;
		font-size: 0.65rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
	}
	.ship-label .addr-block {
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.35;
	}
	.tracking {
		margin-top: 0.75rem;
		font-family: ui-monospace, monospace;
	}
</style>