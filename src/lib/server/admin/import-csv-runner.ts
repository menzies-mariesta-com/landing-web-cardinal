import { parse } from 'csv-parse/sync';
import { createProduct } from '#lib/server/admin/catalog-mutations.ts';
import type { LineageTag } from '#lib/domain/enums.ts';

export async function runProductImportCsv(text: string): Promise<number> {
	const rows = parse(text, { columns: true, skip_empty_lines: true }) as Record<string, string>[];
	let count = 0;
	for (const row of rows) {
		await createProduct({
			slug: row.slug,
			title: row.title,
			description: row.description ?? '',
			lineageTag: (row.lineage ?? row.lineage_tag ?? 'relic') as LineageTag,
			sku: row.sku,
			priceCents: Math.round(Number(row.price) * 100),
			stockQty: Number(row.stock ?? 0)
		});
		count++;
	}
	return count;
}