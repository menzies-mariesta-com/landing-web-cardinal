import {
	DEFAULT_CATALOG_BASE_CURRENCY,
	DEFAULT_USD_MMK_RATE,
	SETTING_CATALOG_BASE_CURRENCY,
	SETTING_FX_USD_MMK,
	parseCatalogBaseCurrency
} from '#lib/domain/currency.ts';
import { getCatalogBaseCurrency } from '#lib/server/currency/catalog-base.ts';
import {
	REGIONAL_FEATURE_KEYS,
	SETTING_FEATURE_CARD_PAYMENTS,
	SETTING_FEATURE_MULTI_CURRENCY,
	SETTING_FEATURE_TAX_LINES,
	SETTING_FLASH_SALES_JSON,
	SETTING_HOME_MERCH_JSON,
	SETTING_LOW_STOCK_ALERT_EMAIL,
	SETTING_LOW_STOCK_ALERTS_ENABLED,
	SETTING_TAX_RULES_JSON
} from '#lib/domain/settings-keys.ts';
import { recordAdminAudit } from '#lib/server/admin/audit.ts';
import { sendLowStockAlertEmailIfEnabled } from '#lib/server/admin/low-stock-alerts.ts';
import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getStoreSettings, setSetting } from '#lib/server/settings/index.ts';
import { requireAdminPermission } from '#lib/server/admin/guards.ts';

export const load: PageServerLoad = async (event) => {
	await requireAdminPermission(event, 'settings:view');
	const settings = await getStoreSettings();
	const catalogBaseCurrency = await getCatalogBaseCurrency();
	return {
		settings,
		catalogBaseCurrency,
		settingKeys: Object.keys(settings),
		regionalFeatureKeys: REGIONAL_FEATURE_KEYS
	};
};

export const actions: Actions = {
	save: async (event) => {
		await requireAdminPermission(event, 'settings:save');
		const fd = await event.request.formData();
		await setSetting('store_name', String(fd.get('store_name') ?? 'Cardinal'));
		await setSetting('cod_copy', String(fd.get('cod_copy') ?? ''));
		const rate = String(fd.get('fx_usd_mmk') ?? DEFAULT_USD_MMK_RATE).trim();
		await setSetting(SETTING_FX_USD_MMK, rate);
		const baseRaw = String(fd.get('catalog_base_currency') ?? DEFAULT_CATALOG_BASE_CURRENCY);
		await setSetting(
			SETTING_CATALOG_BASE_CURRENCY,
			parseCatalogBaseCurrency(baseRaw)
		);
		await setSetting(SETTING_FEATURE_MULTI_CURRENCY, fd.get('feature_multi_currency') === 'on' ? '1' : '0');
		await setSetting(SETTING_FEATURE_TAX_LINES, fd.get('feature_tax_lines') === 'on' ? '1' : '0');
		await setSetting(SETTING_FEATURE_CARD_PAYMENTS, fd.get('feature_card_payments') === 'on' ? '1' : '0');
		await setSetting(SETTING_FLASH_SALES_JSON, String(fd.get('flash_sales_json') ?? '[]'));
		await setSetting(SETTING_HOME_MERCH_JSON, String(fd.get('home_merch_json') ?? ''));
		await setSetting(SETTING_TAX_RULES_JSON, String(fd.get('tax_rules_json') ?? '[]'));
		await setSetting(
			SETTING_LOW_STOCK_ALERTS_ENABLED,
			fd.get('low_stock_alerts_enabled') === 'on' ? '1' : '0'
		);
		await setSetting(SETTING_LOW_STOCK_ALERT_EMAIL, String(fd.get('low_stock_alert_email') ?? '').trim());
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'save',
			resource: 'settings'
		});
		return { saved: true };
	},
	sendLowStockNow: async (event) => {
		await requireAdminPermission(event, 'settings:save');
		const result = await sendLowStockAlertEmailIfEnabled();
		await recordAdminAudit({
			actorUserId: event.locals.user?.id,
			action: 'low_stock_email',
			resource: 'settings',
			detail: result
		});
		if (!result.sent) {
			return fail(400, { lowStockMessage: result.reason ?? 'Could not send' });
		}
		return { lowStockSent: true, lowStockCount: result.count };
	}
};