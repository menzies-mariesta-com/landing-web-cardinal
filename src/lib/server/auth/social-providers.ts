import {
	APPLE_APP_BUNDLE_ID,
	APPLE_CLIENT_ID,
	APPLE_CLIENT_KEY,
	APPLE_CLIENT_SECRET,
	FACEBOOK_CLIENT_ID,
	FACEBOOK_CLIENT_SECRET,
	GITHUB_CLIENT_ID,
	GITHUB_CLIENT_SECRET,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET,
	MICROSOFT_CLIENT_ID,
	MICROSOFT_CLIENT_SECRET
} from '$app/env/private';

type SocialProviderConfig = {
	clientId: string;
	clientSecret: string;
	clientKey?: string;
	appBundleIdentifier?: string;
};

function provider(clientId?: string, clientSecret?: string, extra?: Partial<SocialProviderConfig>) {
	if (!clientId?.trim() || !clientSecret?.trim()) return undefined;
	return { clientId, clientSecret, ...extra };
}

/** OAuth apps enabled via env; missing credentials are omitted from Better Auth. */
export function socialProvidersFromEnv() {
	return {
		google: provider(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET),
		microsoft: provider(MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET),
		github: provider(GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET),
		apple: provider(APPLE_CLIENT_ID, APPLE_CLIENT_SECRET, {
			clientKey: APPLE_CLIENT_KEY,
			appBundleIdentifier: APPLE_APP_BUNDLE_ID
		}),
		facebook: provider(FACEBOOK_CLIENT_ID, FACEBOOK_CLIENT_SECRET)
	};
}

/** Provider ids that have both client ID and secret set in env. */
export function configuredSocialProviderIds(): StoreSocialProvider[] {
	return Object.entries(socialProvidersFromEnv())
		.filter(([, config]) => config !== undefined)
		.map(([id]) => id as StoreSocialProvider);
}

export type StoreSocialProvider = keyof ReturnType<typeof socialProvidersFromEnv>;