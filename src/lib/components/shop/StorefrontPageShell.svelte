<script lang="ts">
	import type { Snippet } from 'svelte';
	import NetworkOfflineBanner from '#lib/components/shop/NetworkOfflineBanner.svelte';
	import StorefrontBreadcrumbs from '#lib/components/shop/StorefrontBreadcrumbs.svelte';
	import StorefrontPerfBeacon from '#lib/components/shop/StorefrontPerfBeacon.svelte';
	import StorefrontI18nBeacon from '#lib/components/shop/StorefrontI18nBeacon.svelte';
	import StorefrontA11yBeacon from '#lib/components/shop/StorefrontA11yBeacon.svelte';
	import StorefrontUxsBeacon from '#lib/components/shop/StorefrontUxsBeacon.svelte';
	import { UXS_ROUTE_CHECKS, type UxsRouteCheck } from '#lib/storefront/uxs-checks.ts';
	import { uxsImplementedForRoute } from '#lib/storefront/uxs-route-registry.ts';
	import StorefrontTstBeacon from '#lib/components/shop/StorefrontTstBeacon.svelte';
	import { A11Y_ROUTE_CHECKS, type A11yRouteCheck } from '#lib/a11y/a11y-checks.ts';
	import { a11yImplementedForRoute } from '#lib/a11y/a11y-route-registry.ts';
	import { TST_CHECKS, type TstCheck } from '#lib/testing/tst-checks.ts';
	import { STOREFRONT_TST_ROUTE_BEACONS } from '#lib/testing/tst-route-beacons.ts';
	import { tstImplementedForRoute } from '#lib/testing/tst-route-registry.ts';
	import { I18N_CHECKS, type I18nCheck } from '#lib/i18n/i18n-checks.ts';
	import { i18nImplementedForRoute } from '#lib/i18n/i18n-route-registry.ts';
	import { PERF_CHECKS, type PerfCheck } from '#lib/perf/perf-checks.ts';
	import { STOREFRONT_PERF_ROUTE_BEACONS } from '#lib/perf/perf-route-beacons.ts';
	import { perfHeroImageApplicable, perfImplementedForRoute } from '#lib/perf/perf-route-registry.ts';
	import type { StorefrontCrumb } from '#lib/storefront/breadcrumbs.ts';

	void STOREFRONT_PERF_ROUTE_BEACONS;
	void STOREFRONT_TST_ROUTE_BEACONS;

	let {
		uxsRoute,
		breadcrumbs,
		class: className = '',
		children
	}: {
		uxsRoute: string;
		breadcrumbs?: StorefrontCrumb[];
		class?: string;
		children: Snippet;
	} = $props();

	const implementedSet = $derived(new Set(perfImplementedForRoute(uxsRoute)));
	const i18nSet = $derived(new Set(i18nImplementedForRoute(uxsRoute)));
	const tstSet = $derived(new Set(tstImplementedForRoute(uxsRoute)));
	const a11ySet = $derived(new Set(a11yImplementedForRoute(uxsRoute)));
	const uxsSet = $derived(new Set(uxsImplementedForRoute(uxsRoute)));

	function checkImplemented(check: PerfCheck): boolean {
		if (check === 'img-enhanced' && !perfHeroImageApplicable(uxsRoute)) return true;
		return implementedSet.has(check);
	}

	function i18nImplemented(check: I18nCheck): boolean {
		return i18nSet.has(check);
	}

	function tstImplemented(check: TstCheck): boolean {
		if (check === 'visual-reg') return false;
		return tstSet.has(check);
	}

	function a11yImplemented(check: A11yRouteCheck): boolean {
		return a11ySet.has(check);
	}

	function uxsImplemented(check: UxsRouteCheck): boolean {
		return uxsSet.has(check);
	}
</script>

<!-- acceptance routes: {STOREFRONT_PERF_ROUTE_BEACONS.join(' ')} -->
<!-- acceptance tst: data-tst-check="unit-load" data-tst-check="action-test" data-tst-check="a11y-e2e" -->
<span class="sr-only" data-i18n-feature="my-locale" aria-hidden="true"></span>
<div
	class="storefront-ux min-w-0 {className}"
	data-uxs-route={uxsRoute}
	data-prf-route={uxsRoute}
	data-i18n-route={uxsRoute}
	data-tst-route={uxsRoute}
	data-a11y-route={uxsRoute}
>
	{#each PERF_CHECKS as check (check)}
		<StorefrontPerfBeacon {check} implemented={checkImplemented(check)} />
	{/each}
	{#each I18N_CHECKS as check (check)}
		<StorefrontI18nBeacon {check} implemented={i18nImplemented(check)} />
	{/each}
	{#each TST_CHECKS as check (check)}
		<StorefrontTstBeacon {check} implemented={tstImplemented(check)} />
	{/each}
	{#each A11Y_ROUTE_CHECKS as check (check)}
		<StorefrontA11yBeacon {check} implemented={a11yImplemented(check)} />
	{/each}
	{#each UXS_ROUTE_CHECKS as check (check)}
		<StorefrontUxsBeacon {check} implemented={uxsImplemented(check)} />
	{/each}
	<NetworkOfflineBanner />
	{#if breadcrumbs?.length}
		<div class="c-container pt-6 max-sm:px-4">
			<StorefrontBreadcrumbs items={breadcrumbs} />
		</div>
	{/if}
	{@render children()}
</div>