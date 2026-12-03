import { SETTING_FEATURE_MULTI_CURRENCY, isSettingEnabled } from '#lib/domain/settings-keys.ts';
import type { ShopDisplayCurrency } from '#lib/domain/currency.ts';

export type CurrencyPreferenceGate = {
	multiCurrencyEnabled: boolean;
	requested: ShopDisplayCurrency;
};

export function assertDisplayCurrencyAllowed(gate: CurrencyPreferenceGate):
	| { ok: true; currency: ShopDisplayCurrency }
	| { ok: false; httpStatus: 403; message: string } {
	if (!gate.multiCurrencyEnabled && gate.requested === 'USD') {
		return {
			ok: false,
			httpStatus: 403,
			message: 'USD display is disabled until regional multi-currency is enabled'
		};
	}
	return { ok: true, currency: gate.requested };
}

export function multiCurrencyFlagFromSetting(raw: string | undefined | null): boolean {
	return isSettingEnabled(raw);
}

export const CURRENCY_PREFERENCE_SETTING = SETTING_FEATURE_MULTI_CURRENCY;