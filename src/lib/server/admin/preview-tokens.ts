import { createHash, randomBytes } from 'node:crypto';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { and, desc, eq, gt } from 'drizzle-orm';

const PREVIEW_TTL_MS = 7 * 86_400_000;

function hashToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

export function createPreviewTokenValue() {
	return randomBytes(24).toString('base64url');
}

export async function issueProductPreviewToken(productId: number, createdByUserId: string) {
	const raw = createPreviewTokenValue();
	const expiresAt = new Date(Date.now() + PREVIEW_TTL_MS);
	await db.insert(s.productPreviewToken).values({
		productId,
		tokenHash: hashToken(raw),
		createdByUserId,
		expiresAt
	});
	return { token: raw, expiresAt };
}

export async function verifyProductPreviewToken(productId: number, rawToken: string): Promise<boolean> {
	const [row] = await db
		.select({ id: s.productPreviewToken.id })
		.from(s.productPreviewToken)
		.where(
			and(
				eq(s.productPreviewToken.productId, productId),
				eq(s.productPreviewToken.tokenHash, hashToken(rawToken)),
				gt(s.productPreviewToken.expiresAt, new Date())
			)
		)
		.limit(1);
	return Boolean(row);
}

export async function listActivePreviewTokens(productId: number) {
	return db
		.select({
			id: s.productPreviewToken.id,
			expiresAt: s.productPreviewToken.expiresAt,
			createdAt: s.productPreviewToken.createdAt
		})
		.from(s.productPreviewToken)
		.where(and(eq(s.productPreviewToken.productId, productId), gt(s.productPreviewToken.expiresAt, new Date())))
		.orderBy(desc(s.productPreviewToken.createdAt));
}