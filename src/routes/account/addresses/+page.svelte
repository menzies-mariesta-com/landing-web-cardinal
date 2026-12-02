<script lang="ts">
	import { validateMmAddress } from '#lib/account/mm-address.ts';
	import ConfirmDestructiveForm from '#lib/components/account/ConfirmDestructiveForm.svelte';
	import ListPaginator from '#lib/components/account/ListPaginator.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let line1 = $state('');
	let city = $state('');
	let postal = $state('');
	let phone = $state('');
	let clientError = $state<string | null>(null);

	function onCreateSubmit(e: SubmitEvent) {
		const result = validateMmAddress({ line1, city, postal, country: 'MM', phone });
		if (!result.ok) {
			e.preventDefault();
			clientError = result.message;
		} else {
			clientError = null;
		}
	}
</script>

<div data-uxa-feature="address-validation">
	<h2 class="text-lg font-bold text-ink">Your addresses</h2>
	<p class="mt-1 text-sm text-ink-muted">Shipping and checkout addresses saved to your account.</p>

	{#if form && 'message' in form && form.message}
		<p class="mt-3 text-sm text-red-700" role="alert">{form.message}</p>
	{/if}

	<ul class="mt-4 space-y-2 text-sm">
		{#each data.addresses as a (a.id)}
			<li class="c-card flex flex-wrap items-center justify-between gap-2 p-3">
				<div>
					{#if a.isDefault}
						<span class="c-badge mb-1 border-brand/30 bg-brand-soft text-brand">Default</span>
					{/if}
					<p class="text-ink">{a.line1}, {a.city} {a.postal}</p>
					{#if a.phone}<p class="text-xs text-ink-muted">{a.phone}</p>{/if}
				</div>
				<div class="flex flex-col items-end gap-2">
					{#if !a.isDefault}
						<form method="post" action="?/setDefault">
							<input type="hidden" name="addressId" value={a.id} />
							<button type="submit" class="c-btn-secondary c-btn-sm">Set as default</button>
						</form>
					{/if}
					<ConfirmDestructiveForm action="?/delete" confirmPhrase="DELETE" submitLabel="Remove address">
						{#snippet hidden()}
							<input type="hidden" name="addressId" value={a.id} />
						{/snippet}
					</ConfirmDestructiveForm>
				</div>
			</li>
		{/each}
	</ul>

	<ListPaginator page={data.page} pageSize={data.pageSize} total={data.totalAddresses} basePath="/account/addresses" />

	<form
		method="post"
		action="?/create"
		class="c-card mt-6 space-y-3 p-4"
		onsubmit={onCreateSubmit}
	>
		<h2 class="font-semibold text-ink">Add address (Myanmar)</h2>
		{#if clientError}<p class="text-sm text-red-700">{clientError}</p>{/if}
		<input class="c-input" name="line1" placeholder="Street address" required bind:value={line1} />
		<input class="c-input" name="city" placeholder="Township / city" required bind:value={city} />
		<input class="c-input" name="postal" placeholder="Postal code (5 digits)" required bind:value={postal} />
		<input class="c-input" name="phone" placeholder="Mobile (09…)" bind:value={phone} />
		<input type="hidden" name="country" value="MM" />
		<button class="c-btn-primary c-btn-sm" type="submit">Save address</button>
	</form>
</div>