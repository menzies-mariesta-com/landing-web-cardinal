<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import CheckoutOrderSummary from '#lib/components/shop/CheckoutOrderSummary.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import type { CheckoutPreview } from '#lib/domain/checkout-preview.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { validateEmail } from '#lib/storefront/form-validation.ts';
	import type { PageProps } from './$types';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/checkout.ts';
	import * as m from '#lib/paraglide/messages.js';

	void I18N_STOREFRONT_ROUTE;

	let { data, form }: PageProps = $props();

	const checkoutCrumbs = crumbs(
		{ label: m.common_cart(), href: '/cart' },
		{ label: m.common_checkout() }
	);

	let savedAddressId = $state('');
	let shippingMethodId = $state(data.methods[0] ? String(data.methods[0].id) : '');
	let payment = $state('cod');
	let coupon = $state('');
	let country = $state('MM');
	let preview = $state<CheckoutPreview>({
		subtotal: data.preview.subtotal,
		discount: data.preview.discount,
		shipping: data.preview.shipping,
		tax: data.preview.tax ?? 0,
		taxLabel: data.preview.taxLabel ?? null,
		codFee: data.preview.codFee ?? 0,
		total: data.preview.total,
		couponMessage: data.preview.couponMessage ?? null,
		discountSource: data.preview.discountSource ?? null,
		freeShipping: data.preview.freeShipping ?? false,
		displayTotalLabel: data.preview.displayTotalLabel ?? null
	});
	const placementKey = crypto.randomUUID();
	let previewLoading = $state(false);
	let previewError = $state<string | null>(null);
	let emailError = $state<string | null>(null);
	let checkoutForm = $state<HTMLFormElement | null>(null);
	let previewTimer: ReturnType<typeof setTimeout> | undefined;

	function fillAddressFromId(id: string) {
		const formEl = checkoutForm;
		if (!id || !formEl) return;
		const a = data.addresses.find((x) => String(x.id) === id);
		if (!a) return;
		(formEl.line1 as HTMLInputElement).value = a.line1;
		(formEl.city as HTMLInputElement).value = a.city;
		(formEl.postal as HTMLInputElement).value = a.postal;
		if (a.country) country = a.country;
		schedulePreview();
	}

	async function refreshPreview() {
		if (!shippingMethodId) return;
		previewLoading = true;
		previewError = null;
		try {
			const res = await fetch('/api/checkout/preview', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'same-origin',
				body: JSON.stringify({
					shippingMethodId: Number(shippingMethodId),
					coupon: coupon || undefined,
					country,
					payment
				})
			});
			if (res.ok) {
				preview = (await res.json()) as CheckoutPreview;
			} else {
				previewError = m.checkout_preview_err();
			}
		} catch {
			previewError = m.checkout_preview_err();
		} finally {
			previewLoading = false;
		}
	}

	function schedulePreview() {
		clearTimeout(previewTimer);
		previewTimer = setTimeout(refreshPreview, 300);
	}

	function onCheckoutSubmit(e: SubmitEvent) {
		const formEl = checkoutForm;
		if (!formEl) return;
		const email = (formEl.email as HTMLInputElement).value;
		const err = validateEmail(email);
		emailError = err?.message ?? null;
		if (err) {
			e.preventDefault();
			(formEl.email as HTMLInputElement).focus();
			return;
		}
		if (!formEl.reportValidity()) {
			e.preventDefault();
		}
	}

	$effect(() => {
		shippingMethodId;
		coupon;
		country;
		payment;
		schedulePreview();
	});

	$effect(() => {
		if (savedAddressId || !data.addresses.length) return;
		const preferred = data.addresses.find((a) => a.isDefault) ?? data.addresses[0];
		if (!preferred) return;
		savedAddressId = String(preferred.id);
		fillAddressFromId(savedAddressId);
	});
</script>

<StorefrontSeoHead
	title={m.checkout_seo_title()}
	description={m.checkout_seo_desc()}
	path="/checkout"
	indexable={false}
	jsonLd={webPageJsonLd(page.url.origin, m.checkout_title(), '/checkout')}
/>

<StorefrontPageShell uxsRoute="/checkout" breadcrumbs={checkoutCrumbs}>
	<InnovationUxMarkers theme="checkout-calm-mode" />
	<div class="c-container grid max-w-5xl gap-8 py-8 lg:grid-cols-2">
		<form
			method="post"
			action="?/place"
			class="c-card space-y-4 p-6"
			bind:this={checkoutForm}
			onsubmit={onCheckoutSubmit}
		>
			<input type="hidden" name="placementKey" value={placementKey} />
			<h1 class="text-xl font-bold text-ink">{m.checkout_title()}</h1>
			{#if form?.message}<p class="text-sm text-red-600" role="alert">{form.message}</p>{/if}
			{#if previewError}
				<div
					class="flex flex-wrap items-center gap-2 rounded-sm border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
				>
					<span>{previewError}</span>
					<button type="button" class="c-btn-secondary c-btn-sm c-touch" onclick={refreshPreview}>
						{m.checkout_retry()}
					</button>
				</div>
			{/if}

			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_email()}
				<input
					class="c-input mt-1"
					name="email"
					type="email"
					required
					autocomplete="email"
					aria-invalid={emailError ? 'true' : undefined}
					aria-describedby={emailError ? 'checkout-email-err' : undefined}
					value={data.user?.email ?? ''}
					oninput={() => (emailError = null)}
				/>
			</label>
			{#if emailError}
				<p id="checkout-email-err" class="text-xs text-red-600">{emailError}</p>
			{/if}
			{#if data.guestEmailVerifyOptional && !data.user}
				<label class="flex min-h-11 items-center gap-2 text-sm text-ink-muted">
					<input
						type="checkbox"
						name="skipGuestVerify"
						class="h-4 w-4 rounded border-border text-brand focus:ring-brand"
					/>
					{m.checkout_skip_verify()}
				</label>
			{/if}
			{#if data.addresses.length > 0}
				<label class="block text-xs font-medium text-ink-muted">
					{m.checkout_saved_address()}
					<HoverSelect
						class="mt-1"
						placeholder={m.checkout_new_address()}
						bind:value={savedAddressId}
						options={data.addresses.map((a) => ({
							value: String(a.id),
							label: `${a.line1}, ${a.city}`
						}))}
						onselect={(id) => fillAddressFromId(id)}
					/>
				</label>
			{/if}
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_street()}
				<input class="c-input mt-1" name="line1" required autocomplete="address-line1" />
			</label>
			<div class="grid gap-4 sm:grid-cols-2">
				<label class="block text-xs font-medium text-ink-muted">
					{m.checkout_city()}
					<input class="c-input mt-1" name="city" required autocomplete="address-level2" />
				</label>
				<label class="block text-xs font-medium text-ink-muted">
					{m.checkout_postal()}
					<input class="c-input mt-1" name="postal" required autocomplete="postal-code" />
				</label>
			</div>
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_country()}
				<HoverSelect
					name="country"
					class="mt-1"
					bind:value={country}
					options={[
						{ value: 'MM', label: m.checkout_country_mm() },
						{ value: 'TH', label: m.checkout_country_th() },
						{ value: 'SG', label: m.checkout_country_sg() }
					]}
				/>
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_phone()}
				<input class="c-input mt-1" name="phone" autocomplete="tel" />
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_shipping_method()}
				<HoverSelect
					name="shippingMethodId"
					class="mt-1"
					bind:value={shippingMethodId}
					options={data.methods.map((meth) => ({ value: String(meth.id), label: meth.name }))}
				/>
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_payment()}
				<HoverSelect
					name="payment"
					class="mt-1"
					bind:value={payment}
					options={[
						{ value: 'cod', label: m.checkout_cod() },
						{ value: 'bank', label: m.checkout_bank() },
						...(data.cardPaymentsEnabled ? [{ value: 'card', label: m.checkout_card_stripe() }] : [])
					]}
				/>
			</label>
			{#if payment === 'cod' && data.codCopy}
				<p class="text-xs text-ink-muted">{data.codCopy}</p>
			{/if}
			{#if payment === 'cod' && data.codFeeCents > 0}
				<p class="text-xs text-ink-muted">
					{m.checkout_cod_fee_note()}
				</p>
			{/if}
			{#if payment === 'bank'}
				<div class="rounded-sm border border-border bg-surface-muted p-3 text-xs text-ink-muted">
					<p class="font-medium text-ink">{m.checkout_bank_block_title()}</p>
					<p class="mt-1 whitespace-pre-wrap">{data.bankInstructions}</p>
				</div>
			{/if}
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_gift_message()}
				<textarea
					class="c-input mt-1"
					name="giftMessage"
					rows="2"
					maxlength="500"
					placeholder={m.checkout_gift_placeholder()}></textarea>
			</label>
			{#if data.user}
				<label class="flex min-h-11 items-center gap-2 text-sm">
					<input
						type="checkbox"
						name="saveAddress"
						class="h-4 w-4 rounded border-border text-brand focus:ring-brand"
					/>
					{m.checkout_save_address()}
				</label>
			{/if}
			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_promo()}
				<input class="c-input mt-1" name="coupon" bind:value={coupon} />
				<button type="button" class="c-btn-ghost c-btn-sm c-touch mt-1" onclick={refreshPreview}>
					{m.checkout_apply_promo()}
				</button>
			</label>
			<button class="c-btn-primary c-touch w-full py-3" type="submit">
				{m.checkout_place_order()}
			</button>
			<a href="/cart" class="c-btn-secondary c-touch block w-full text-center">{m.checkout_back_cart()}</a>
		</form>

		<CheckoutOrderSummary
			lines={data.lines}
			{preview}
			settlementCurrency={data.displayCurrency}
			loading={previewLoading}
		/>
	</div>
</StorefrontPageShell>
