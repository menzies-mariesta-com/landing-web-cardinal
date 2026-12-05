import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export function isNeonDatabaseUrl(url: string): boolean {
	try {
		const normalized = url.replace(/^postgres(ql)?:/, 'https:');
		const host = new URL(normalized).hostname.toLowerCase();
		return host.endsWith('.neon.tech') || host.includes('neon.tech');
	} catch {
		return false;
	}
}

export type AppDatabase = ReturnType<typeof createDrizzle>;

export function createDrizzle(databaseUrl: string) {
	const workspace = process.env.CARDINAL_WORKSPACE ?? 'neon';
	const useNeonDriver =
		workspace !== 'local' && (workspace === 'neon' || isNeonDatabaseUrl(databaseUrl));

	if (useNeonDriver) {
		return drizzleNeon(neon(databaseUrl), { schema });
	}
	const client = postgres(databaseUrl, { max: 10 });
	return drizzlePostgres(client, { schema });
}