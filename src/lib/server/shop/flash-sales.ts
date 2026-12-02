import { getSetting } from '#lib/server/settings/index.ts';
import { SETTING_FLASH_SALES_JSON } from '#lib/domain/settings-keys.ts';

export type FlashSaleWindow = {
	productSlug: string;
	label?: string;
	endsAt: string;
};

export function parseFlashSales(raw: string): FlashSaleWindow[] {
	if (!raw.trim()) return [];
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!Array.isArray(parsed)) return [];
		const now = Date.now();
		return parsed
			.filter(
				(row): row is FlashSaleWindow =>
					typeof row === 'object' &&
					row !== null &&
					typeof (row as FlashSaleWindow).productSlug === 'string' &&
					typeof (row as FlashSaleWindow).endsAt === 'string'
			)
			.filter((row) => new Date(row.endsAt).getTime() > now);
	} catch {
		return [];
	}
}

export async function listActiveFlashSales(): Promise<FlashSaleWindow[]> {
	const raw = await getSetting(SETTING_FLASH_SALES_JSON, '[]');
	return parseFlashSales(raw);
}