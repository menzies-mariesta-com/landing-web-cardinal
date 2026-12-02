import type { CardinalRole } from '#lib/domain/enums.ts';
import { error, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';

export function roleFromUser(user: { role?: string | null } | undefined): CardinalRole {
	const r = user?.role ?? 'customer';
	if (r === 'admin' || r === 'staff') return r;
	return 'customer';
}

export function requireUser(event: RequestEvent) {
	if (!event.locals.user) throw redirect(302, `/login?redirect=${encodeURIComponent(event.url.pathname)}`);
	return event.locals.user;
}

export function requireAdmin(event: RequestEvent) {
	requireUser(event);
	if (event.locals.role !== 'admin' && event.locals.role !== 'staff') {
		throw error(403, 'Admin access required');
	}
}

export function isAdminRole(role: CardinalRole): boolean {
	return role === 'admin' || role === 'staff';
}

/** Blocks unverified accounts from checkout, reviews, and security-sensitive account APIs. */
export async function requireVerifiedEmail(event: RequestEvent): Promise<void> {
	const user = requireUser(event);
	const [row] = await db.select().from(schema.user).where(eq(schema.user.id, user.id));
	if (!row?.emailVerified) {
		throw redirect(302, `/verify-email?redirect=${encodeURIComponent(event.url.pathname)}`);
	}
}

export function requireUserApi(event: RequestEvent) {
	if (!event.locals.user) throw error(401, 'Sign in required');
	return event.locals.user;
}