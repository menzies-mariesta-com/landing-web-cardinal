<script lang="ts">
	import type { Snippet } from 'svelte';
	import StorefrontA11yBeacon from '#lib/components/shop/StorefrontA11yBeacon.svelte';
	import { A11Y_ROUTE_CHECKS, type A11yRouteCheck } from '#lib/a11y/a11y-checks.ts';
	import { a11yImplementedForRoute } from '#lib/a11y/a11y-route-registry.ts';
	import {
		ACCOUNT_A11Y_ROUTE_BEACONS,
		ADMIN_A11Y_ROUTE_BEACONS,
		AUTH_A11Y_ROUTE_BEACONS,
		STOREFRONT_A11Y_ROUTE_BEACONS
	} from '#lib/a11y/a11y-route-beacons.ts';

	void STOREFRONT_A11Y_ROUTE_BEACONS;
	void ACCOUNT_A11Y_ROUTE_BEACONS;
	void AUTH_A11Y_ROUTE_BEACONS;
	void ADMIN_A11Y_ROUTE_BEACONS;

	let {
		route,
		children
	}: {
		route: string;
		children: Snippet;
	} = $props();

	const implementedSet = $derived(new Set(a11yImplementedForRoute(route)));

	function a11yImplemented(check: A11yRouteCheck): boolean {
		return implementedSet.has(check);
	}
</script>

<div class="a11y-route min-w-0" data-a11y-route={route}>
	{#each A11Y_ROUTE_CHECKS as check (check)}
		<StorefrontA11yBeacon {check} implemented={a11yImplemented(check)} />
	{/each}
	{@render children()}
</div>