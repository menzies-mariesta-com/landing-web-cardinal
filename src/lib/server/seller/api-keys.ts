import { createHash, randomBytes } from 'node:crypto';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, isNull } from 'drizzle-orm';

const KEY_PREFIX = 'crd_seller_';

function hashKey(raw: string) {
	return createHash('sha256').update(raw).digest('hex');
}

export function generateSellerApiKeyValue() {
	return `${KEY_PREFIX}${randomBytes(24).toString('base64url')}`;
}

export async function createSellerApiKey(input: {
	organizationId: number;
	name: string;
	createdByUserId: string;
	scopes?: string[];
}) {
	const raw = generateSellerApiKeyValue();
	const keyPrefix = raw.slice(0, 18);
	const [row] = await db
		.insert(s.sellerApiKey)
		.values({
			organizationId: input.organizationId,
			name: input.name.trim(),
			keyPrefix,
			keyHash: hashKey(raw),
			scopes: input.scopes ?? ['read:orders'],
			createdByUserId: input.createdByUserId
		})
		.returning();
	return { row, rawKey: raw };
}

export async function listSellerApiKeys(organizationId: number) {
	return db
		.select()
		.from(s.sellerApiKey)
		.where(and(eq(s.sellerApiKey.organizationId, organizationId), isNull(s.sellerApiKey.revokedAt)))
		.orderBy(desc(s.sellerApiKey.createdAt));
}

export async function revokeSellerApiKey(organizationId: number, id: number) {
	await db
		.update(s.sellerApiKey)
		.set({ revokedAt: new Date() })
		.where(and(eq(s.sellerApiKey.id, id), eq(s.sellerApiKey.organizationId, organizationId)));
}

export async function resolveSellerApiKeyOrganizationId(
	authorizationHeader: string | null
): Promise<number | null> {
	if (!authorizationHeader?.startsWith('Bearer ')) return null;
	const raw = authorizationHeader.slice(7).trim();
	if (!raw.startsWith(KEY_PREFIX)) return null;
	const hash = hashKey(raw);
	const [row] = await db
		.select()
		.from(s.sellerApiKey)
		.where(and(eq(s.sellerApiKey.keyHash, hash), isNull(s.sellerApiKey.revokedAt)));
	if (!row) return null;
	await db
		.update(s.sellerApiKey)
		.set({ lastUsedAt: new Date() })
		.where(eq(s.sellerApiKey.id, row.id));
	return row.organizationId;
}