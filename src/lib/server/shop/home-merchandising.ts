import { getSetting } from '#lib/server/settings/index.ts';
import { SETTING_HOME_MERCH_JSON } from '#lib/domain/settings-keys.ts';
import { parseHomeMerchJson, type HomeMerchConfig } from '#lib/domain/home-merchandising.ts';

export async function loadHomeMerchandising(): Promise<HomeMerchConfig> {
	const raw = await getSetting(SETTING_HOME_MERCH_JSON, '');
	return parseHomeMerchJson(raw);
}