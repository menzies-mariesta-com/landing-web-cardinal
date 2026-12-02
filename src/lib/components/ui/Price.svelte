<script lang="ts">
	import { page } from '$app/state';
	import { formatUsdCatalogCents } from '#lib/currency/money.ts';
	import {
		DEFAULT_USD_MMK_RATE,
		parseShopDisplayCurrency,
		parseUsdMmkRate,
		type ShopDisplayCurrency
	} from '#lib/domain/currency.ts';

	let { cents, class: className = '' }: { cents: number; class?: string } = $props();

	const display = $derived(
		parseShopDisplayCurrency((page.data as { displayCurrency?: string }).displayCurrency)
	);
	const usdToMmk = $derived(
		parseUsdMmkRate(String((page.data as { usdToMmk?: number }).usdToMmk ?? DEFAULT_USD_MMK_RATE))
	);
	const label = $derived(formatUsdCatalogCents(cents, display as ShopDisplayCurrency, usdToMmk));
</script>

<span class={className} data-i18n-feature="number-format">{label}</span>