<script lang="ts">
	import { page } from '$app/state';
	import { adminCan, adminCanAny } from '#lib/admin/permissions-client.ts';
	import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
	import AdminPermissionHint from '#lib/components/admin/AdminPermissionHint.svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		permission?: AdminPermission;
		anyOf?: readonly AdminPermission[];
		children: Snippet;
		fallback?: Snippet;
		/** When true (default), show permission hint instead of hiding silently. */
		showHint?: boolean;
	}

	let { permission, anyOf, children, fallback, showHint = true }: Props = $props();

	const perms = $derived((page.data.adminPermissions ?? []) as AdminPermission[]);
	const allowed = $derived(
		anyOf ? adminCanAny(perms, anyOf) : permission ? adminCan(perms, permission) : false
	);
</script>

{#if allowed}
	{@render children()}
{:else if fallback}
	{@render fallback()}
{:else if showHint}
	<AdminPermissionHint {permission} {anyOf} />
{/if}