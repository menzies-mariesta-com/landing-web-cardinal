import { readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { createDrizzle } from '../src/lib/server/db/create-client.ts';

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
	console.error('DATABASE_URL or DATABASE_URL_UNPOOLED required');
	process.exit(1);
}

const db = createDrizzle(url);
const file = new URL('../drizzle/0001_product_search_fts.sql', import.meta.url);
const script = readFileSync(file, 'utf8').replace(/--[^\n]*\n/g, '\n');

/** Split SQL on statement terminators, ignoring semicolons inside $$ ... $$ blocks. */
function splitSqlStatements(source: string): string[] {
	const out: string[] = [];
	let buf = '';
	let inDollar = false;
	for (let i = 0; i < source.length; i++) {
		const ch = source[i];
		if (!inDollar && ch === '$' && source[i + 1] === '$') {
			inDollar = true;
			buf += '$$';
			i++;
			continue;
		}
		if (inDollar && ch === '$' && source[i + 1] === '$') {
			inDollar = false;
			buf += '$$';
			i++;
			continue;
		}
		if (!inDollar && ch === ';') {
			const stmt = buf.trim();
			if (stmt.length > 0) out.push(stmt);
			buf = '';
			continue;
		}
		buf += ch;
	}
	const tail = buf.trim();
	if (tail.length > 0) out.push(tail);
	return out;
}

for (const stmt of splitSqlStatements(script)) {
	await db.execute(sql.raw(`${stmt};`));
}
console.log('Applied product full-text search migration');