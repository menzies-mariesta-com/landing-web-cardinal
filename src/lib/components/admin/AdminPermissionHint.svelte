<script lang="ts">
	import type { AdminPermission } from '#lib/domain/admin-permissions.ts';
	import { ADMIN_PERMISSION_LABELS } from '#lib/admin/permission-labels.ts';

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
</script>

<div
	class="rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950"
	data-adm-feature="permission-hint"
	role="status"
>
	<span class="font-medium">Not available.</span>
	Your role needs <code class="rounded bg-white/80 px-1 font-mono">{needed}</code>. Ask a store owner in
	<a class="text-brand underline" href="/admin/team">Team</a>.
</div>