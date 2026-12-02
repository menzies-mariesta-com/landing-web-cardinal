import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
import type { z } from 'zod';

export type ApiCorsPolicy = 'same-origin-only' | 'webhook-exempt' | 'public-read';

export type RouteAuthz =
	| { kind: 'public' }
	| { kind: 'session-user' }
	| { kind: 'admin'; permission: AdminPermission }
	| { kind: 'cron-bearer' }
	| { kind: 'stripe-signature' }
	| { kind: 'import-session-or-key' };

export type RouteSecurityProfile = {
	/** Registry key matching `/api/...` path */
	path: string;
	authz: RouteAuthz;
	rateLimit?: { bucket: string; limit: number; windowMs: number };
	maxBodyBytes?: number;
	csrfOnMutation?: boolean;
	cors: ApiCorsPolicy;
	/** Log admin permission denials via audit log */
	auditOnDeny?: boolean;
	idempotent?: boolean;
	bodySchema?: z.ZodType;
};