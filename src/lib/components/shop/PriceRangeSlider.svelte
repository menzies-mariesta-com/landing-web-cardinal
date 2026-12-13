<script lang="ts">
	import type { CatalogBaseCurrency, ShopDisplayCurrency } from '#lib/domain/currency.ts';
	import {
		catalogMinorToDisplayMajor,
		displayCurrencyLabel,
		displayMajorToCatalogMinor
	} from '#lib/currency/money.ts';
	import { formatGroupedAmount } from '#lib/format.ts';

	let {
		systemMinCents,
		systemMaxCents,
		displayCurrency,
		catalogBaseCurrency,
		usdToMmk,
		valueMinCents = $bindable<number | undefined>(),
		valueMaxCents = $bindable<number | undefined>()
	}: {
		systemMinCents: number;
		systemMaxCents: number;
		displayCurrency: ShopDisplayCurrency;
		catalogBaseCurrency: CatalogBaseCurrency;
		usdToMmk: number;
		valueMinCents?: number;
		valueMaxCents?: number;
	} = $props();

	const floor = $derived(
		Math.floor(catalogMinorToDisplayMajor(systemMinCents, displayCurrency, catalogBaseCurrency, usdToMmk))
	);
	const ceiling = $derived(
		Math.ceil(catalogMinorToDisplayMajor(systemMaxCents, displayCurrency, catalogBaseCurrency, usdToMmk)) ||
			floor + 1
	);

	let minVal = $state(0);
	let maxVal = $state(0);

	$effect.pre(() => {
		minVal =
			valueMinCents !== undefined
				? Math.floor(
						catalogMinorToDisplayMajor(valueMinCents, displayCurrency, catalogBaseCurrency, usdToMmk)
					)
				: floor;
		maxVal =
			valueMaxCents !== undefined
				? Math.ceil(
						catalogMinorToDisplayMajor(valueMaxCents, displayCurrency, catalogBaseCurrency, usdToMmk)
					)
				: ceiling;
	});

	const rangePct = $derived(
		ceiling === floor ? 100 : ((maxVal - minVal) / (ceiling - floor)) * 100
	);
	const minPct = $derived(ceiling === floor ? 0 : ((minVal - floor) / (ceiling - floor)) * 100);

	const unit = $derived(displayCurrencyLabel(displayCurrency));

	function displayMajorToCatalogMinorLocal(amount: number): number {
		return displayMajorToCatalogMinor(amount, displayCurrency, catalogBaseCurrency, usdToMmk);
	}

	function clamp() {
		if (minVal > maxVal) {
			const t = minVal;
			minVal = maxVal;
			maxVal = t;
		}
		minVal = Math.max(floor, Math.min(ceiling, minVal));
		maxVal = Math.max(floor, Math.min(ceiling, maxVal));
		valueMinCents = minVal === floor ? undefined : displayMajorToCatalogMinorLocal(minVal);
		valueMaxCents = maxVal === ceiling ? undefined : displayMajorToCatalogMinorLocal(maxVal);
	}

	function onMinInput(e: Event) {
		minVal = Number((e.currentTarget as HTMLInputElement).value);
		clamp();
	}
	function onMaxInput(e: Event) {
		maxVal = Number((e.currentTarget as HTMLInputElement).value);
		clamp();
	}
</script>

<div class="space-y-3">
	<div class="flex justify-between text-xs font-medium text-ink">
		<span>{formatGroupedAmount(minVal)} {unit}</span>
		<span>{formatGroupedAmount(maxVal)} {unit}</span>
	</div>
	<div class="relative h-8">
		<div class="absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-border"></div>
		<div
			class="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand"
			style={`left:${minPct}%;width:${rangePct}%`}
		></div>
		<input
			class="range-thumb absolute inset-x-0 top-0 z-10 w-full appearance-none bg-transparent"
			type="range"
			min={floor}
			max={ceiling}
			step="1"
			value={minVal}
			aria-label="Minimum price"
			oninput={onMinInput}
		/>
		<input
			class="range-thumb absolute inset-x-0 top-0 z-20 w-full appearance-none bg-transparent"
			type="range"
			min={floor}
			max={ceiling}
			step="1"
			value={maxVal}
			aria-label="Maximum price"
			oninput={onMaxInput}
		/>
	</div>
	<p class="text-[11px] text-ink-muted">
		Range across active listings: {formatGroupedAmount(floor)} – {formatGroupedAmount(ceiling)} {unit}
		<span class="block">Prices shown in {displayCurrency}</span>
	</p>
</div>

<style>
	.range-thumb {
		height: 2rem;
		pointer-events: none;
	}
	.range-thumb::-webkit-slider-thumb {
		pointer-events: auto;
		appearance: none;
		height: 1.125rem;
		width: 1.125rem;
		border-radius: 9999px;
		border: 2px solid var(--color-brand, #b91c1c);
		background: white;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
	}
	.range-thumb::-moz-range-thumb {
		pointer-events: auto;
		height: 1.125rem;
		width: 1.125rem;
		border-radius: 9999px;
		border: 2px solid var(--color-brand, #b91c1c);
		background: white;
	}
</style>