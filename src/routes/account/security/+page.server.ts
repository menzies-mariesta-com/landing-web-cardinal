import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { configuredSocialProviderIds } from '#lib/server/auth/social-providers.ts';
import { auth } from '#lib/server/auth.ts';
import { db } from '#lib/server/db/index.ts';
import * as s from '#lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { parseUserAgentLabel } from '#lib/server/auth/session-device.ts';

export const load: PageServerLoad = async (event) => {
	const { user } = await event.parent();
	const connectedAccounts = await db
		.select({ providerId: s.account.providerId })
		.from(s.account)
		.where(eq(s.account.userId, user.id));
	const linked = new Set(connectedAccounts.map((a) => a.providerId));
	const socialProviders = configuredSocialProviderIds();

	const sessions = await auth.api.listSessions({ headers: event.request.headers });
	const devices = sessions.map((sess) => ({
		id: sess.id,
		token: sess.token,
		createdAt: sess.createdAt,
		expiresAt: sess.expiresAt,
		ipAddress: sess.ipAddress,
		userAgent: sess.userAgent,
		label: parseUserAgentLabel(sess.userAgent),
		isCurrent: sess.id === event.locals.session?.id
	}));

	return {
		socialProviders,
		linkedProviders: [...linked],
		devices,
		currentSessionId: event.locals.session?.id ?? null,
		accountEmail: user.email
	};
};

export const actions: Actions = {
	revokeSession: async (event) => {
		const fd = await event.request.formData();
		if (String(fd.get('confirm') ?? '').toUpperCase() !== 'REVOKE') {
			return fail(400, { message: 'Type REVOKE to sign out this device.' });
		}
		const token = String(fd.get('token') ?? '');
		if (!token) return { revoked: false };
		await auth.api.revokeSession({ headers: event.request.headers, body: { token } });
		return { revoked: true };
	},
	revokeOtherSessions: async (event) => {
		const fd = await event.request.formData();
		if (String(fd.get('confirm') ?? '').toUpperCase() !== 'REVOKE') {
			return fail(400, { message: 'Type REVOKE to sign out other devices.' });
		}
		await auth.api.revokeOtherSessions({ headers: event.request.headers });
		return { revokedOthers: true };
	}
};