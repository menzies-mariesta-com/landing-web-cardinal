/** Admin `setting` table keys for store behavior. */

export const SETTING_FEATURE_MULTI_CURRENCY = 'feature_multi_currency';
export const SETTING_FEATURE_TAX_LINES = 'feature_tax_lines';
export const SETTING_FEATURE_CARD_PAYMENTS = 'feature_card_payments';
export const SETTING_FLASH_SALES_JSON = 'flash_sales_json';
export const SETTING_TAX_RULES_JSON = 'tax_rules_json';
export const SETTING_LOW_STOCK_ALERTS_ENABLED = 'low_stock_alerts_enabled';
export const SETTING_LOW_STOCK_ALERT_EMAIL = 'low_stock_alert_email';
export const SETTING_COD_FEE_CENTS = 'cod_fee_cents';
export const SETTING_BANK_TRANSFER_INSTRUCTIONS = 'bank_transfer_instructions';
export const SETTING_FEATURE_ABANDONED_CART = 'feature_abandoned_cart';
export const SETTING_FEATURE_GUEST_EMAIL_VERIFY_OPTIONAL = 'feature_guest_email_verify_optional';
export const SETTING_FEATURE_MEMBERSHIP_MANUAL = 'feature_membership_manual';
export const SETTING_FEATURE_SELLER_PLAN_MANUAL = 'feature_seller_plan_manual';
/** JSON: homepage section visibility, copy overrides, and A/B controls (`HomeMerchConfig`). */
export const SETTING_HOME_MERCH_JSON = 'home_merch_json';

export const REGIONAL_FEATURE_KEYS = [
	SETTING_FEATURE_MULTI_CURRENCY,
	SETTING_FEATURE_TAX_LINES,
	SETTING_FEATURE_CARD_PAYMENTS
] as const;

export function isSettingEnabled(value: string | undefined | null): boolean {
	return value === '1' || value === 'true' || value === 'on';
}
