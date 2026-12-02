import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
	console.error('DATABASE_URL or DATABASE_URL_UNPOOLED required');
	process.exit(1);
}

const sql = neon(url);
const file = new URL('../drizzle/0001_product_search_fts.sql', import.meta.url);
const script = readFileSync(file, 'utf8');
const statements = script
	.split(/;\s*\n/)
	.map((s) => s.trim())
	.filter((s) => s.length > 0 && !s.startsWith('--'));

for (const stmt of statements) {
	// Neon serverless driver accepts a raw SQL string for migration batches.
	await (sql as (query: string) => Promise<unknown>)(`${stmt};`);
}
console.log('Applied product full-text search migration');