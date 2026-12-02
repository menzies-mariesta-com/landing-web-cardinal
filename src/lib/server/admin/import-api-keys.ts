import { createHash, randomBytes } from 'node:crypto';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, isNull } from 'drizzle-orm';

const KEY_PREFIX = 'crd_import_';

function hashKey(raw: string) {
	return createHash('sha256').update(raw).digest('hex');
}

export function generateImportApiKeyValue() {
	return `${KEY_PREFIX}${randomBytes(24).toString('base64url')}`;
}

export async function createImportApiKey(name: string, createdByUserId: string) {
	const raw = generateImportApiKeyValue();
	const keyPrefix = raw.slice(0, 16);
	const [row] = await db
		.insert(s.importApiKey)
		.values({
			name,
			keyPrefix,
			keyHash: hashKey(raw),
			createdByUserId
		})
		.returning();
	return { row, rawKey: raw };
}

export async function listImportApiKeys() {
	return db
		.select()
		.from(s.importApiKey)
		.where(isNull(s.importApiKey.revokedAt))
		.orderBy(desc(s.importApiKey.createdAt));
}

export async function revokeImportApiKey(id: number) {
	await db.update(s.importApiKey).set({ revokedAt: new Date() }).where(eq(s.importApiKey.id, id));
}

export async function resolveImportApiKeyUserId(authorizationHeader: string | null): Promise<string | null> {
	if (!authorizationHeader?.startsWith('Bearer ')) return null;
	const raw = authorizationHeader.slice(7).trim();
	if (!raw.startsWith(KEY_PREFIX)) return null;
	const hash = hashKey(raw);
	const [row] = await db
		.select()
		.from(s.importApiKey)
		.where(and(eq(s.importApiKey.keyHash, hash), isNull(s.importApiKey.revokedAt)));
	if (!row) return null;
	await db.update(s.importApiKey).set({ lastUsedAt: new Date() }).where(eq(s.importApiKey.id, row.id));
	return row.createdByUserId ?? null;
}