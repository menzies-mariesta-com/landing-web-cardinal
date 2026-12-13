import { db } from '#lib/server/db/index.ts';
import { sql } from 'drizzle-orm';

let ftsReady: boolean | null = null;

/** Detect whether product_search_tsv migration has been applied. */
export async function productFtsAvailable(): Promise<boolean> {
	if (ftsReady !== null) return ftsReady;
	try {
		const result = await db.execute(sql`
			SELECT column_name
			FROM information_schema.columns
			WHERE table_name = 'product' AND column_name = 'search_tsv'
			LIMIT 1
		`);
		const dataRows = Array.isArray(result)
			? result
			: ((result as { rows?: unknown[] }).rows ?? []);
		ftsReady = dataRows.length > 0;
	} catch {
		ftsReady = false;
	}
	return ftsReady;
}

/** Rebuild tsvector for all products (run after migration). */
export async function refreshProductSearchIndex(): Promise<void> {
	if (!(await productFtsAvailable())) {
		throw new Error('search_tsv column missing; run pnpm run db:migrate-search first');
	}
	await db.execute(sql`
		UPDATE product
		SET search_tsv = to_tsvector(
			'english',
			coalesce(title, '') || ' ' || coalesce(search_document, '') || ' ' || coalesce(description, '')
		)
	`);
}