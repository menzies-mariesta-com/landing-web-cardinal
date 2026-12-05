<script lang="ts">
	import { page } from '$app/state';
	import { formatCatalogMinor } from '#lib/currency/money.ts';
	import {
		DEFAULT_CATALOG_BASE_CURRENCY,
		DEFAULT_USD_MMK_RATE,
		parseCatalogBaseCurrency,
		parseShopDisplayCurrency,
		parseUsdMmkRate,
		type CatalogBaseCurrency,
		type ShopDisplayCurrency
	} from '#lib/domain/currency.ts';

	let {
		cents,
		catalogBase: catalogBaseProp,
		class: className = ''
	}: {
		cents: number;
		/** When set, `cents` are in this catalog currency (per-product or order currency). */
		catalogBase?: CatalogBaseCurrency;
		class?: string;
	} = $props();

	const display = $derived(
		parseShopDisplayCurrency((page.data as { displayCurrency?: string }).displayCurrency)
	);
	const usdToMmk = $derived(
		parseUsdMmkRate(String((page.data as { usdToMmk?: number }).usdToMmk ?? DEFAULT_USD_MMK_RATE))
	);
	const catalogBase = $derived(
		catalogBaseProp ??
			parseCatalogBaseCurrency(
				(page.data as { catalogBaseCurrency?: string }).catalogBaseCurrency ??
					DEFAULT_CATALOG_BASE_CURRENCY
			)
	);
	const label = $derived(
		formatCatalogMinor(cents, catalogBase, display as ShopDisplayCurrency, usdToMmk)
	);
</script>

<span class={className} data-i18n-feature="number-format">{label}</span>