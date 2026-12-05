<script lang="ts">
	import AdminConfirmMoneyForm from '#lib/components/admin/AdminConfirmMoneyForm.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

{#snippet viewOnly()}
	<div class="grid max-w-2xl gap-6">
		<section class="c-card space-y-2 p-5 text-sm">
			<h2 class="font-bold text-ink">Store identity</h2>
			<p>{data.settings.store_name ?? 'Cardinal'}</p>
			<p class="text-xs text-ink-muted">
				View only — assign <code class="rounded bg-surface-muted px-1">settings:save</code> to edit.
			</p>
		</section>
		<section class="c-card space-y-2 p-5 text-sm">
			<h2 class="font-bold text-ink">Catalog base currency</h2>
			<p class="font-mono">{data.catalogBaseCurrency}</p>
			<h2 class="font-bold text-ink">MMK per 1 USD</h2>
			<p class="font-mono">{data.settings.fx_usd_mmk ?? '2100'}</p>
		</section>
	</div>
{/snippet}

<AdminIfCan permission="settings:save" fallback={viewOnly}>
	<AdminConfirmMoneyForm message="Save payment and FX settings? Shoppers will see new rates on next page load.">
	<form id="adm-settings" method="post" action="?/save" class="grid max-w-2xl gap-6">
		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Store identity</h2>
			<label class="block text-xs font-medium text-ink-muted">
				Store name
				<input class="c-input mt-1" name="store_name" value={data.settings.store_name ?? 'Cardinal'} />
			</label>
			<p class="text-xs text-ink-muted">Shown in emails, checkout, and browser titles where configured.</p>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Currency exchange</h2>
			<p class="text-xs text-ink-muted">
				Default currency for <strong class="text-ink">new products</strong> in admin (each product can still be USD or MMK).
				Shoppers always use the navbar USD/MMK toggle; amounts convert with this rate.
			</p>
			<fieldset class="space-y-2">
				<legend class="text-xs font-medium text-ink-muted">Default price currency (new products)</legend>
				<div class="flex flex-wrap gap-4 text-sm">
					<label class="flex items-center gap-2">
						<input
							type="radio"
							name="catalog_base_currency"
							value="USD"
							checked={data.catalogBaseCurrency === 'USD'}
						/>
						USD (prices in dollars and cents)
					</label>
					<label class="flex items-center gap-2">
						<input
							type="radio"
							name="catalog_base_currency"
							value="MMK"
							checked={data.catalogBaseCurrency === 'MMK'}
						/>
						MMK (whole kyats)
					</label>
				</div>
				<p class="text-xs text-amber-800">
					Changing base currency does not convert existing product prices. Re-enter prices or switch only on a new
					catalog.
				</p>
			</fieldset>
			<label class="block text-xs font-medium text-ink-muted">
				MMK per 1 USD
				<input
					class="c-input mt-1 max-w-xs"
					name="fx_usd_mmk"
					type="number"
					min="1"
					step="1"
					value={data.settings.fx_usd_mmk ?? '2100'}
					required
				/>
			</label>
			<p class="text-xs text-ink-muted">
				Example at 2100: $10.00 USD base ↔ 21,000 MMK when the shopper uses the non-base currency.
			</p>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Regional features (feature flags)</h2>
			<p class="text-xs text-ink-muted">
				Off by default for Myanmar MVP. Enable when expanding beyond MMK-first checkout.
			</p>
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					name="feature_multi_currency"
					class="rounded border-border text-brand focus:ring-brand"
					checked={data.settings.feature_multi_currency === '1'}
				/>
				Legacy multi-currency flag (navbar toggle is always on; safe to leave unchecked)
			</label>
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					name="feature_tax_lines"
					class="rounded border-border text-brand focus:ring-brand"
					checked={data.settings.feature_tax_lines === '1'}
				/>
				Show tax line items at checkout (requires tax rules)
			</label>
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					name="feature_card_payments"
					class="rounded border-border text-brand focus:ring-brand"
					checked={data.settings.feature_card_payments === '1'}
				/>
				Enable card payment methods (requires PSP integration)
			</label>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Tax rules (JSON)</h2>
			<p class="text-xs text-ink-muted">
				Requires <strong>tax line items</strong> feature flag. Example:
				<code class="rounded bg-surface-muted px-1">{`[{"country":"MM","rateBps":0,"label":"No VAT"},{"country":"TH","rateBps":700,"label":"VAT 7%"}]`}</code>
			</p>
			<textarea class="c-input font-mono text-xs" name="tax_rules_json" rows="4"
				>{data.settings.tax_rules_json ?? '[{"country":"MM","rateBps":0,"label":"Myanmar"}]'}</textarea
			>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Homepage merchandising (JSON)</h2>
			<p class="text-xs text-ink-muted">
				Section visibility, titles, empty-state copy, hero A/B overrides, and editorial video toggle (<code class="rounded bg-surface-muted px-1">editorial-video</code>).
				Featured product picks are still curated under <a class="text-brand" href="/admin/featured">Featured collections</a>.
			</p>
			<textarea
				class="c-input font-mono text-xs"
				name="home_merch_json"
				rows="12"
				placeholder={'{"sections":{"flash-sales":{"enabled":true,"title":"Flash sales"}}}'}
				>{data.settings.home_merch_json ?? ''}</textarea
			>
			<p class="text-xs text-ink-muted">
				When <code class="rounded bg-surface-muted px-1">sections.editorial-video.enabled</code> is true (default), home uses
				the 21:9 cinematic hero at <code class="rounded bg-surface-muted px-1">static/media/hero/cardinal-editorial.mp4</code>
				(untouched source:
				<code class="rounded bg-surface-muted px-1">cardinal-editorial.original.mp4</code>).
				Set <code class="rounded bg-surface-muted px-1">enabled: false</code> for the legacy text hero. Optional
				<code class="rounded bg-surface-muted px-1">editorialVideoNote</code>
				for storefront placeholder text until video ships.
			</p>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Flash sales (JSON)</h2>
			<p class="text-xs text-ink-muted">
				Array of <code class="rounded bg-surface-muted px-1">{`{ "productSlug", "endsAt" (ISO), "label"? }`}</code>
			</p>
			<textarea class="c-input font-mono text-xs" name="flash_sales_json" rows="6"
				>{data.settings.flash_sales_json ?? '[]'}</textarea
			>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Low-stock email alerts</h2>
			<p class="text-xs text-ink-muted">
				Email when variants are at or below their threshold. Schedule
				<code class="rounded bg-surface-muted px-1">POST /api/cron/low-stock</code> with
				<code class="rounded bg-surface-muted px-1">Authorization: Bearer $CRON_SECRET</code>.
			</p>
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					name="low_stock_alerts_enabled"
					class="rounded border-border text-brand focus:ring-brand"
					checked={data.settings.low_stock_alerts_enabled === '1'}
				/>
				Enable low-stock alert emails
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				Alert recipient
				<input
					class="c-input mt-1"
					type="email"
					name="low_stock_alert_email"
					value={data.settings.low_stock_alert_email ?? ''}
					placeholder="ops@example.com"
				/>
			</label>
		</section>

		<section class="c-card space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">Checkout &amp; payments</h2>
			<label class="block text-xs font-medium text-ink-muted">
				COD / bank transfer instructions
				<textarea class="c-input mt-1" name="cod_copy" rows="5">{data.settings.cod_copy ?? ''}</textarea>
			</label>
			<p class="text-xs text-ink-muted">
				Customer-facing copy on checkout for cash-on-delivery or manual payment methods.
			</p>
		</section>

		<section class="c-card space-y-3 p-5 text-xs text-ink-muted">
			<h2 class="text-sm font-bold text-ink">Environment</h2>
			<dl class="grid gap-2 sm:grid-cols-2">
				<div>
					<dt>Catalog base currency</dt>
					<dd class="font-mono text-ink">{data.catalogBaseCurrency}</dd>
				</div>
				<div>
					<dt>Settings keys stored</dt>
					<dd class="font-mono text-ink">{data.settingKeys.length}</dd>
				</div>
			</dl>
		</section>

		<div class="flex flex-wrap gap-3">
			<button class="c-btn-secondary w-fit" type="submit" formaction="?/sendLowStockNow">Send low-stock report now</button>
		</div>
	</form>
	</AdminConfirmMoneyForm>
	<AdminStickySaveBar formId="adm-settings" label="Save settings" />
</AdminIfCan>