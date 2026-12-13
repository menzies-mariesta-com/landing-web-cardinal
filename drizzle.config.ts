import { defineConfig } from 'drizzle-kit';

// Env is loaded by `scripts/with-workspace.mjs` before drizzle-kit runs (inherits process.env).

const dbUrl =
	process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!dbUrl) throw new Error('DATABASE_URL or DATABASE_URL_UNPOOLED is not set');

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle',
	dialect: 'postgresql',
	dbCredentials: { url: dbUrl },
	verbose: true,
	strict: true
});
