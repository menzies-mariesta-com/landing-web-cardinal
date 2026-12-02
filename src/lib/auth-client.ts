import { createAuthClient } from 'better-auth/svelte';
import { emailOTPClient, twoFactorClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
	plugins: [
		emailOTPClient(),
		twoFactorClient({
			twoFactorPage: '/login/two-factor'
		})
	]
});