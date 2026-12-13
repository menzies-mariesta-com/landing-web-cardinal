<script lang="ts">
	import { page } from '$app/state';
	import { ADMIN_PERMISSION_LABELS } from '#lib/admin/permission-labels.ts';
	import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
	import { panelJob } from '#lib/domain/admin-permissions.ts';

	let {
		permission,
		anyOf
	}: {
		permission?: AdminPermission;
		anyOf?: readonly AdminPermission[];
	} = $props();

	const needed = $derived(
		anyOf?.length ? anyOf.join(' or ') : permission ? (ADMIN_PERMISSION_LABELS[permission] ?? permission) : 'additional permission'
	);
	const job = $derived(panelJob((page.data.adminPermissions ?? []) as string[]));
</script>

<div
	class="rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950"
	data-adm-feature="permission-hint"
	role="status"
>
	{#if job === 'admin'}
		<span class="font-medium">View only.</span>
		Sellers change products, stock, and orders.
	{:else}
		<span class="font-medium">Not available.</span>
		Your account needs <code class="rounded bg-white/80 px-1 font-mono">{needed}</code>. An admin manages sellers
		from <a class="text-brand underline" href="/admin/team">Team</a>.
	{/if}
</div>
