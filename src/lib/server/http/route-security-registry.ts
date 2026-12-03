import type { RouteSecurityProfile } from './route-security-types.ts';
import {
	analyticsEventBodySchema,
	avatarPresignBodySchema,
	checkoutPreviewBodySchema,
	currencyBodySchema,
	presignBodySchema,
	reviewPresignBodySchema,
	shopConsentBodySchema
} from './route-security-schemas.ts';

export const ROUTE_SECURITY_PROFILES = {
	'api.account.avatar.presign': {
		path: '/api/account/avatar/presign',
		authz: { kind: 'session-user' },
		rateLimit: { bucket: 'avatar-presign', limit: 12, windowMs: 60_000 },
		maxBodyBytes: 4096,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		auditOnDeny: true,
		bodySchema: avatarPresignBodySchema
	},
	'api.account.avatar.blob': {
		path: '/api/account/avatar/blob',
		authz: { kind: 'session-user' },
		rateLimit: { bucket: 'avatar-upload', limit: 12, windowMs: 60_000 },
		maxBodyBytes: 2 * 1024 * 1024 + 16_384,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		auditOnDeny: true
	},
	'api.checkout.preview': {
		path: '/api/checkout/preview',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'checkout-preview', limit: 60, windowMs: 60_000 },
		maxBodyBytes: 8192,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		bodySchema: checkoutPreviewBodySchema
	},
	'api.cron.low-stock': {
		path: '/api/cron/low-stock',
		authz: { kind: 'cron-bearer' },
		rateLimit: { bucket: 'cron-low-stock', limit: 6, windowMs: 60_000 },
		maxBodyBytes: 4096,
		cors: 'webhook-exempt',
		idempotent: true
	},
	'api.cron.abandoned-cart': {
		path: '/api/cron/abandoned-cart',
		authz: { kind: 'cron-bearer' },
		rateLimit: { bucket: 'cron-abandoned-cart', limit: 6, windowMs: 60_000 },
		maxBodyBytes: 4096,
		cors: 'webhook-exempt',
		idempotent: true
	},
	'api.currency': {
		path: '/api/currency',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'currency-preference', limit: 40, windowMs: 60_000 },
		maxBodyBytes: 1024,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		idempotent: true,
		bodySchema: currencyBodySchema
	},
	'api.events': {
		path: '/api/events',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'analytics-events', limit: 120, windowMs: 60_000 },
		maxBodyBytes: 16_384,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		bodySchema: analyticsEventBodySchema
	},
	'api.import.catalog': {
		path: '/api/import/catalog',
		authz: { kind: 'import-session-or-key' },
		rateLimit: { bucket: 'api-import-catalog', limit: 10, windowMs: 60_000 },
		maxBodyBytes: 2 * 1024 * 1024,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		auditOnDeny: true
	},
	'api.media.key': {
		path: '/api/media/[key]',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'media-redirect', limit: 300, windowMs: 60_000 },
		cors: 'public-read'
	},
	'api.neon.health': {
		path: '/api/neon/health',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'neon-health', limit: 30, windowMs: 60_000 },
		cors: 'public-read'
	},
	'api.reviews.id.helpful': {
		path: '/api/reviews/[id]/helpful',
		authz: { kind: 'session-user' },
		rateLimit: { bucket: 'review-helpful', limit: 40, windowMs: 60_000 },
		maxBodyBytes: 512,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		idempotent: true
	},
	'api.reviews.presign': {
		path: '/api/reviews/presign',
		authz: { kind: 'session-user' },
		rateLimit: { bucket: 'review-presign', limit: 24, windowMs: 60_000 },
		maxBodyBytes: 4096,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		bodySchema: reviewPresignBodySchema
	},
	'api.reviews.blob': {
		path: '/api/reviews/blob',
		authz: { kind: 'session-user' },
		rateLimit: { bucket: 'review-upload', limit: 24, windowMs: 60_000 },
		maxBodyBytes: 4 * 1024 * 1024 + 16_384,
		csrfOnMutation: true,
		cors: 'same-origin-only'
	},
	'api.search.autocomplete': {
		path: '/api/search/autocomplete',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'search-autocomplete', limit: 120, windowMs: 60_000 },
		cors: 'public-read'
	},
	'api.shop.consent': {
		path: '/api/shop/consent',
		authz: { kind: 'public' },
		rateLimit: { bucket: 'shop-consent', limit: 30, windowMs: 60_000 },
		maxBodyBytes: 1024,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		idempotent: true,
		bodySchema: shopConsentBodySchema
	},
	'api.stripe.webhook': {
		path: '/api/stripe/webhook',
		authz: { kind: 'stripe-signature' },
		rateLimit: { bucket: 'stripe-webhook', limit: 200, windowMs: 60_000 },
		maxBodyBytes: 256 * 1024,
		cors: 'webhook-exempt',
		idempotent: true
	},
	'api.upload.presign': {
		path: '/api/upload/presign',
		authz: { kind: 'admin', permission: 'products:create' },
		rateLimit: { bucket: 'upload-presign', limit: 30, windowMs: 60_000 },
		maxBodyBytes: 4096,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		auditOnDeny: true,
		bodySchema: presignBodySchema
	},
	'api.upload.blob': {
		path: '/api/upload/blob',
		authz: { kind: 'admin', permission: 'products:create' },
		rateLimit: { bucket: 'upload-blob', limit: 30, windowMs: 60_000 },
		maxBodyBytes: 8 * 1024 * 1024 + 65_536,
		csrfOnMutation: true,
		cors: 'same-origin-only',
		auditOnDeny: true
	}
} satisfies Record<string, RouteSecurityProfile>;

export type RouteSecurityId = keyof typeof ROUTE_SECURITY_PROFILES;