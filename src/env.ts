import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	CARDINAL_WORKSPACE: {
		description: 'Active dev workspace profile: local (home Postgres) or neon.',
		schema: (value) => value,
		default: 'neon'
	},
	DATABASE_URL: { description: 'The database connection string.' },
	DATABASE_URL_UNPOOLED: {
		description: 'Direct Postgres URL for migrations (no pooler).',
		schema: (value) => value
	},
	S3_ACCESS_KEY_ID: {
		description: 'Neon Object Storage access key (not AWS_* — reserved on Netlify).',
		schema: (value) => value
	},
	S3_SECRET_ACCESS_KEY: {
		description: 'Neon Object Storage secret key.',
		schema: (value) => value
	},
	S3_ENDPOINT_URL: {
		description: 'Neon Object Storage S3-compatible endpoint URL.',
		schema: (value) => value
	},
	S3_REGION: {
		description: 'Neon Object Storage region.',
		schema: (value) => value
	},
	NEON_BRANCH_ID: {
		description: 'Linked Neon branch id (for function URLs).',
		schema: (value) => value,
		default: ''
	},
	NEON_FUNCTION_HOST_SUFFIX: {
		description: 'Hostname suffix for Neon Functions on this branch.',
		schema: (value) => value,
		default: ''
	},
	ORIGIN: {
		description: 'The app origin (base URL), e.g. `http://localhost:5173`.'
	},
	BETTER_AUTH_SECRET: {
		description:
			'Secret used to sign tokens. For production use 32 characters generated with high entropy. See [Better Auth installation](https://www.better-auth.com/docs/installation).'
	},
	GOOGLE_CLIENT_ID: { schema: (value) => value, description: 'Google OAuth client ID.' },
	GOOGLE_CLIENT_SECRET: { schema: (value) => value, description: 'Google OAuth client secret.' },
	MICROSOFT_CLIENT_ID: { schema: (value) => value, description: 'Microsoft / Outlook OAuth client ID.' },
	MICROSOFT_CLIENT_SECRET: {
		schema: (value) => value,
		description: 'Microsoft / Outlook OAuth client secret.'
	},
	GITHUB_CLIENT_ID: { schema: (value) => value, description: 'GitHub OAuth client ID.' },
	GITHUB_CLIENT_SECRET: { schema: (value) => value, description: 'GitHub OAuth client secret.' },
	FACEBOOK_CLIENT_ID: { schema: (value) => value, description: 'Facebook OAuth app ID.' },
	FACEBOOK_CLIENT_SECRET: { schema: (value) => value, description: 'Facebook OAuth app secret.' },
	APPLE_CLIENT_ID: { schema: (value) => value, description: 'Apple Sign In service ID.' },
	APPLE_CLIENT_SECRET: { schema: (value) => value, description: 'Apple Sign In client secret.' },
	APPLE_CLIENT_KEY: { schema: (value) => value, description: 'Apple Sign In private key.' },
	APPLE_APP_BUNDLE_ID: { schema: (value) => value, description: 'Apple app bundle identifier.' },
	BOOTSTRAP_ADMIN_EMAIL: {
		description: 'Email that receives admin role on first registration.',
		schema: (value) => value
	},
	STORE_CURRENCY: {
		description: 'Default store currency code.',
		schema: (value) => value
	},
	PUBLIC_STORAGE_BASE_URL: {
		description: 'Public base URL for uploaded product images.',
		schema: (value) => value
	},
	TRANSACTIONAL_EMAIL_API_KEY: {
		description: 'Resend (or compatible) API key for transactional email.',
		schema: (value) => value,
		default: ''
	},
	TRANSACTIONAL_EMAIL_FROM: {
		description: 'From address for transactional email, e.g. Cardinal <orders@example.com>.',
		schema: (value) => value,
		default: ''
	}
});