import { isAdminRole, requireUser } from '#lib/server/guards.ts';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { LayoutServerLoad } from './$types';
import { unreadNotificationCount } from '#lib/server/notifications/index.ts';
import { EMAIL_PREFS_COOKIE, parseEmailPrefs } from '#lib/server/account/email-prefs-cookie.ts';
import { getPrimarySellerContext } from '#lib/server/organization/index.ts';

export const load: LayoutServerLoad = async (event) => {
	const sessionUser = requireUser(event);

	const [profile] = await db.select().from(schema.user).where(eq(schema.user.id, sessionUser.id));
	if (!profile) {
		throw new Error('User profile missing');
	}

	const role = event.locals.role;

	const unreadNotifications = await unreadNotificationCount(sessionUser.id);
	const emailPrefs = parseEmailPrefs(event.cookies.get(EMAIL_PREFS_COOKIE));
	const sellerContext = await getPrimarySellerContext(sessionUser.id);

	return {
		user: {
			id: profile.id,
			name: profile.name,
			email: profile.email
		},
		unreadNotifications,
		profile: {
			id: profile.id,
			name: profile.name,
			email: profile.email,
			image: profile.image,
			emailVerified: profile.emailVerified,
			twoFactorEnabled: profile.twoFactorEnabled ?? false,
			createdAt: profile.createdAt,
			updatedAt: profile.updatedAt
		},
		role,
		isAdmin: isAdminRole(role),
		sellerOrganization: sellerContext?.organization ?? null,
		sessionExpiresAt: event.locals.session?.expiresAt ?? null,
		emailPrefs
	};
};