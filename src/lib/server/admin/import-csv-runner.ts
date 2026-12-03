import { parse } from 'csv-parse/sync';
import { createProduct } from '#lib/server/admin/catalog-mutations.ts';
import type { LineageTag } from '#lib/domain/enums.ts';
import { parseAdminPriceToCatalogMinor } from '#lib/currency/money.ts';
import { getCatalogBaseCurrency } from '#lib/server/currency/catalog-base.ts';

export async function runProductImportCsv(text: string): Promise<number> {
	const catalogBase = await getCatalogBaseCurrency();
	const rows = parse(text, { columns: true, skip_empty_lines: true }) as Record<string, string>[];
	let count = 0;
	for (const row of rows) {
		await createProduct({
			slug: row.slug,
			title: row.title,
			description: row.description ?? '',
			lineageTag: (row.lineage ?? row.lineage_tag ?? 'relic') as LineageTag,
			sku: row.sku,
			priceCents: parseAdminPriceToCatalogMinor(row.price, catalogBase),
			stockQty: Number(row.stock ?? 0)
		});
		count++;
	}
	return count;
}