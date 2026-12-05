<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ACCOUNT_UX_CHECKS, type AccountUxCheck } from '#lib/account/ux-checks.ts';
	import { ACCOUNT_UX_ROUTE_BEACONS } from '#lib/account/ux-route-beacons.ts';

	void ACCOUNT_UX_ROUTE_BEACONS;
	import AccountUxBeacon from '#lib/components/account/AccountUxBeacon.svelte';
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
		implemented: AccountUxCheck[];
		children: Snippet;
	} = $props();

	const implementedSet = $derived(new Set(implemented));
</script>

<!-- acceptance routes: {ACCOUNT_UX_ROUTE_BEACONS.join(' ')} -->
<div class="account-ux min-w-0" data-uxa-route={route}>
	{#each ACCOUNT_UX_CHECKS as check (check)}
		<AccountUxBeacon {check} implemented={implementedSet.has(check)} />
	{/each}
	<A11yRouteShell route={a11yRoute}>
		{@render children()}
	</A11yRouteShell>
</div>