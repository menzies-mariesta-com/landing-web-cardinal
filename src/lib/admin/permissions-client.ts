import type { AdminPermission } from '#lib/domain/admin-permissions.ts';

export function adminCan(
	permissions: readonly AdminPermission[] | undefined,
	required: AdminPermission
): boolean {
	return permissions?.includes(required) ?? false;
}

export function adminCanAny(
	permissions: readonly AdminPermission[] | undefined,
	required: readonly AdminPermission[]
): boolean {
	return required.some((p) => adminCan(permissions, p));
}