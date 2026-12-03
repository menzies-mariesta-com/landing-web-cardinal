import {
	DEFAULT_CATALOG_BASE_CURRENCY,
	parseCatalogBaseCurrency,
	SETTING_CATALOG_BASE_CURRENCY,
	type CatalogBaseCurrency
} from '#lib/domain/currency.ts';
import { getSetting } from '#lib/server/settings/index.ts';

export async function getCatalogBaseCurrency(): Promise<CatalogBaseCurrency> {
	return parseCatalogBaseCurrency(
		await getSetting(SETTING_CATALOG_BASE_CURRENCY, DEFAULT_CATALOG_BASE_CURRENCY)
	);
}