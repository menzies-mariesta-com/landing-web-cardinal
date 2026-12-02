import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { CardinalRole } from '#lib/domain/enums.ts';
import { ensureBootstrapAdmin } from '#lib/server/auth.ts';

/** Authoritative role from Postgres (session JWT may omit or stale `role`). */
export async function resolveUserRole(user: {
	id: string;
	email: string;
}): Promise<CardinalRole> {
	await ensureBootstrapAdmin(user.email, user.id);

	const [row] = await db
		.select({ role: schema.user.role })
		.from(schema.user)
		.where(eq(schema.user.id, user.id));

	const r = row?.role?.trim();
	if (r === 'admin' || r === 'staff') return r;
	return 'customer';
}