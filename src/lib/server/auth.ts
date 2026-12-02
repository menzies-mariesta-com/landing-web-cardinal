import { dev } from '$app/env';
import { BOOTSTRAP_ADMIN_EMAIL, ORIGIN, BETTER_AUTH_SECRET } from '$app/env/private';
import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins/admin';
import { adminAc, defaultAc } from 'better-auth/plugins/admin/access';
import { emailOTP } from 'better-auth/plugins/email-otp';
import { twoFactor } from 'better-auth/plugins/two-factor';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/server/db/index.ts';
import * as schema from '#lib/server/db/schema';
import { deliverAuthOtp } from '#lib/server/auth/otp-delivery.ts';
import { ensureUserInOwnerGroup } from '#lib/server/admin/permissions.ts';
import { socialProvidersFromEnv } from '#lib/server/auth/social-providers.ts';

const customerAc = defaultAc.newRole({ user: [], session: [] });
const staffAc = defaultAc.newRole({
	user: ['list', 'get', 'update'],
	session: ['list', 'revoke']
});

const socialProviders = Object.fromEntries(
	Object.entries(socialProvidersFromEnv()).filter(([, v]) => v !== undefined)
);

export const auth = betterAuth({
	baseURL: ORIGIN,
	secret: BETTER_AUTH_SECRET,
	rateLimit: {
		enabled: !dev,
		window: 60,
		max: 100,
		storage: 'memory'
	},
	database: drizzleAdapter(db, { provider: 'pg', schema }),
	emailAndPassword: {
		enabled: true,
		minPasswordLength: 10,
		requireEmailVerification: false,
		disableSignUp: true
	},
	emailVerification: {
		sendOnSignUp: true,
		autoSignInAfterVerification: true
	},
	user: {
		deleteUser: {
			enabled: true,
			deleteTokenExpiresIn: 3600
		}
	},
	socialProviders,
	plugins: [
		emailOTP({
			async sendVerificationOTP(data) {
				await deliverAuthOtp({
					email: data.email,
					otp: data.otp,
					channel: 'email-otp',
					purpose: data.type
				});
			}
		}),
		twoFactor({
			issuer: 'Cardinal',
			allowPasswordless: true,
			otpOptions: {
				async sendOTP({ user, otp }) {
					if (!user.email) return;
					await deliverAuthOtp({
						email: user.email,
						otp,
						channel: 'two-factor'
					});
				}
			}
		}),
		admin({
			defaultRole: 'customer',
			adminRoles: ['admin', 'staff'],
			roles: {
				customer: customerAc,
				staff: staffAc,
				admin: adminAc
			}
		}),
		sveltekitCookies(getRequestEvent)
	]
});

export async function ensureBootstrapAdmin(email: string, userId: string) {
	const bootstrap = BOOTSTRAP_ADMIN_EMAIL;
	if (!bootstrap || email !== bootstrap) return;
	const { eq } = await import('drizzle-orm');
	await db.update(schema.user).set({ role: 'admin' }).where(eq(schema.user.id, userId));
	await ensureUserInOwnerGroup(userId);
}