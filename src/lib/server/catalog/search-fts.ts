import { db } from '#lib/server/db/index.ts';
import { sql } from 'drizzle-orm';

let ftsReady: boolean | null = null;

/** Detect whether product_search_tsv migration has been applied. */
export async function productFtsAvailable(): Promise<boolean> {
	if (ftsReady !== null) return ftsReady;
	try {
		const rows = await db.execute(sql`
			SELECT column_name
			FROM information_schema.columns
			WHERE table_name = 'product' AND column_name = 'search_tsv'
			LIMIT 1
		`);
		ftsReady = Array.isArray(rows) ? rows.length > 0 : Boolean(rows);
	} catch {
		ftsReady = false;
	}
	return ftsReady;
}

/** Rebuild tsvector for all products (run after migration). */
export async function refreshProductSearchIndex(): Promise<void> {
	if (!(await productFtsAvailable())) {
		throw new Error('search_tsv column missing; run npm run db:migrate-search first');
	}
	await db.execute(sql`
		UPDATE product
		SET search_tsv = to_tsvector(
			'english',
			coalesce(title, '') || ' ' || coalesce(search_document, '') || ' ' || coalesce(description, '')
		)
	`);
}