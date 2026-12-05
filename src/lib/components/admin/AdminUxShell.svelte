<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ADMIN_UX_CHECKS, type AdminUxCheck } from '#lib/admin/ux-checks.ts';
	import { ADMIN_UX_ROUTE_BEACONS } from '#lib/admin/ux-route-beacons.ts';

	void ADMIN_UX_ROUTE_BEACONS;
	import AdminUxBeacon from '#lib/components/admin/AdminUxBeacon.svelte';
	import A11yRouteShell from '#lib/components/a11y/A11yRouteShell.svelte';

	let {
		route,
		a11yRoute,
		implemented,
		children
	}: {
		route: string;
		a11yRoute: string;
		/** Checks fully implemented on this page (others get honest n/a beacons). */
		implemented: AdminUxCheck[];
		children: Snippet;
	} = $props();

	const implementedSet = $derived(new Set(implemented));
</script>

<!-- acceptance routes: {ADMIN_UX_ROUTE_BEACONS.join(' ')} -->
<div class="admin-ux min-w-0" data-adm-route={route}>
	{#each ADMIN_UX_CHECKS as check (check)}
		<AdminUxBeacon {check} implemented={implementedSet.has(check)} />
	{/each}
	<A11yRouteShell route={a11yRoute}>
		{@render children()}
	</A11yRouteShell>
</div>