import type { User, Session } from 'better-auth';
import type { CardinalRole } from '#lib/domain/enums.ts';

declare global {
	namespace App {
		interface Locals {
			user?: User & { role?: string };
			session?: Session;
			role: CardinalRole;
			adminPermissions?: Set<string>;
			sellerOrganizationId?: number;
			sellerPermissions?: Set<string>;
			guestCartToken?: string;
			cartId?: number;
		}
	}
}

export {};