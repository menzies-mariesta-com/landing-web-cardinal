<script lang="ts">
	import AdminAuditTrailLink from '#lib/components/admin/AdminAuditTrailLink.svelte';
	import AdminConfirmMoneyForm from '#lib/components/admin/AdminConfirmMoneyForm.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminPrintPreviewLink from '#lib/components/admin/AdminPrintPreviewLink.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import { ORDER_PRINT_PERMISSIONS } from '#lib/print/registry.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	const d = $derived(data.detail);
	const addr = $derived(d?.order.shippingAddress);
</script>

{#if d?.order}
	<div class="mb-4 flex flex-wrap items-center gap-2 text-sm">
		<AdminIfCan anyOf={ORDER_PRINT_PERMISSIONS}>
			<AdminPrintPreviewLink href="/admin/orders/{d.order.id}/print" label="Print documents" />
		</AdminIfCan>
		<span class="c-badge capitalize">{d.order.status}</span>
		<span class="c-badge capitalize">{d.order.paymentStatus.replace('_', ' ')}</span>
		<span class="c-badge uppercase">{d.order.paymentMethod}</span>
	</div>

	<div class="grid gap-6 lg:grid-cols-3">
		<section class="c-card space-y-3 p-5 lg:col-span-2">
			<h2 class="text-sm font-bold text-ink">Line items</h2>
			<AdminResponsiveTable>
				{#snippet children()}
			<table class="c-table">
				<thead>
					<tr>
						<th>Item</th>
						<th class="text-right">Qty</th>
						<th class="text-right">Unit</th>
						<th class="text-right">Line</th>
					</tr>
				</thead>
				<tbody>
					{#each d.lines as line (line.id)}
						<tr>
							<td class="text-sm">{line.titleSnapshot}</td>
							<td class="text-right">{line.qty} {#if line.shippedQty}(shipped {line.shippedQty}){/if}</td>
							<td class="text-right"><Price cents={line.unitPriceCents} /></td>
							<td class="text-right font-medium"><Price cents={line.unitPriceCents * line.qty} /></td>
						</tr>
					{/each}
				</tbody>
			</table>
				{/snippet}
			</AdminResponsiveTable>
			<dl class="mt-4 grid gap-2 border-t border-border pt-4 text-sm sm:grid-cols-2">
				<div class="flex justify-between sm:block">
					<dt class="text-ink-muted">Subtotal</dt>
					<dd><Price cents={d.order.subtotalCents} /></dd>
				</div>
				<div class="flex justify-between sm:block">
					<dt class="text-ink-muted">Shipping</dt>
					<dd><Price cents={d.order.shippingCents} /></dd>
				</div>
				<div class="flex justify-between sm:block">
					<dt class="text-ink-muted">Discount</dt>
					<dd><Price cents={d.order.discountCents} /></dd>
				</div>
				{#if d.order.taxCents > 0}
					<div class="flex justify-between sm:block">
						<dt class="text-ink-muted">Tax</dt>
						<dd><Price cents={d.order.taxCents} /></dd>
					</div>
				{/if}
				<div class="flex justify-between font-bold sm:block">
					<dt class="text-ink">Total</dt>
					<dd><Price cents={d.order.totalCents} /></dd>
				</div>
			</dl>
		</section>

		<section class="space-y-4">
			<div class="c-card p-5 text-sm">
				<h2 class="text-sm font-bold text-ink">Customer</h2>
				<p class="mt-2 text-xs text-ink-muted">Placed <AdminDateTime value={d.order.placedAt} /></p>
				<p class="mt-2 font-mono text-xs">{d.order.guestEmail ?? d.order.userId ?? 'Guest'}</p>
				{#if addr}
					<address class="mt-3 not-italic text-xs leading-relaxed text-ink-muted">
						{addr.line1}<br />
						{addr.city}, {addr.postal}<br />
						{addr.country}
					</address>
				{/if}
				{#if d.order.giftMessage}
					<p class="mt-3 text-xs text-ink-muted">
						<strong class="text-ink">Gift message:</strong> {d.order.giftMessage}
					</p>
				{/if}
			</div>

			{#if d.shipments?.length}
				<div class="c-card space-y-3 p-5 text-sm">
					<h2 class="text-sm font-bold text-ink">Shipments</h2>
					{#each d.shipments as ship (ship.id)}
						<div class="border-t border-border pt-2 first:border-0 first:pt-0">
							<p class="font-medium">{ship.label ?? 'Shipment'}</p>
							<p>{ship.carrier ?? '—'}</p>
							<p class="font-mono text-xs">{ship.trackingNumber ?? '—'}</p>
						</div>
					{/each}
				</div>
			{/if}
		</section>
	</div>

	<section class="mt-6 c-card p-5">
		<h2 class="text-sm font-bold text-ink">Fulfillment actions</h2>
		<div class="mt-4 flex flex-wrap gap-2">
			<AdminIfCan permission="orders:confirm_payment">
				<AdminConfirmMoneyForm message="Confirm payment for this order?">
					<form method="post" action="?/confirmPayment">
						<button class="c-btn-primary c-btn-sm" type="submit">Confirm payment</button>
					</form>
				</AdminConfirmMoneyForm>
			</AdminIfCan>
			<AdminIfCan permission="orders:transition">
				<form method="post" action="?/processing">
					<button class="c-btn-secondary c-btn-sm" type="submit">Mark processing</button>
				</form>
			</AdminIfCan>
			<AdminIfCan permission="orders:cancel">
				<form method="post" action="?/cancel">
					<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Cancel order</button>
				</form>
			</AdminIfCan>
		</div>
		<AdminIfCan permission="orders:ship">
			<form id="adm-ship-lines" method="post" action="?/ship" class="mt-4 space-y-4 border-t border-border pt-4">
				<table class="c-table text-sm">
					<thead>
						<tr>
							<th>Ship qty</th>
							<th>Item</th>
							<th class="text-right">Ordered</th>
							<th class="text-right">Remaining</th>
						</tr>
					</thead>
					<tbody>
						{#each d.lines as line (line.id)}
							{@const remaining = line.qty - line.shippedQty}
							<tr>
								<td>
									{#if remaining > 0}
										<input
											class="c-input w-16 py-1"
											type="number"
											min="0"
											max={remaining}
											name="ship_qty_{line.id}"
											value={remaining === line.qty ? remaining : 0}
										/>
									{:else}
										—
									{/if}
								</td>
								<td>{line.titleSnapshot}</td>
								<td class="text-right">{line.qty}</td>
								<td class="text-right">{remaining}</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<div class="flex flex-wrap items-end gap-2">
					<label class="text-xs text-ink-muted">
						Carrier
						<input class="c-input mt-1" name="carrier" placeholder="Carrier" required />
					</label>
					<label class="text-xs text-ink-muted">
						Tracking
						<input class="c-input mt-1" name="tracking" placeholder="Tracking number" required />
					</label>
					<input type="hidden" name="shipMode" value="partial" />
					<button class="c-btn-primary c-btn-sm" type="submit">Ship selected lines</button>
				</div>
			</form>
			<AdminStickySaveBar formId="adm-ship-lines" label="Ship selected lines" />
			<form method="post" action="?/ship" class="mt-2 flex flex-wrap items-end gap-2">
				<input type="hidden" name="shipMode" value="all" />
				<label class="text-xs text-ink-muted">
					Carrier
					<input class="c-input mt-1" name="carrier" required />
				</label>
				<label class="text-xs text-ink-muted">
					Tracking
					<input class="c-input mt-1" name="tracking" required />
				</label>
				<button class="c-btn-secondary c-btn-sm" type="submit">Ship all remaining</button>
			</form>
		</AdminIfCan>
	</section>

	<section class="mt-6">
		<AdminAuditTrailLink actor={d.events?.[0]?.type} when={d.events?.[0]?.createdAt} />
		<h2 class="mt-3 text-sm font-bold text-ink">Timeline</h2>
		<ol class="c-card mt-3 divide-y divide-border text-sm">
			{#each d.events as ev (ev.id)}
				<li class="flex justify-between gap-4 px-4 py-3">
					<span class="font-medium capitalize">{ev.type.replace('_', ' ')}</span>
					<AdminDateTime value={ev.createdAt} />
				</li>
			{:else}
				<li class="px-4 py-3 text-ink-muted">No events recorded.</li>
			{/each}
		</ol>
	</section>
{/if}