import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export async function getSetting(key: string, fallback = '') {
	const [row] = await db.select().from(s.setting).where(eq(s.setting.key, key));
	return row?.value ?? fallback;
}

export async function setSetting(key: string, value: string) {
	await db
		.insert(s.setting)
		.values({ key, value })
		.onConflictDoUpdate({ target: s.setting.key, set: { value } });
}

export async function getStoreSettings() {
	const rows = await db.select().from(s.setting);
	return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}