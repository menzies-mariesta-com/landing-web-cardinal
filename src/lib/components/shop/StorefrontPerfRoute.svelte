<script lang="ts">
	import type { Snippet } from 'svelte';
	import StorefrontA11yBeacon from '#lib/components/shop/StorefrontA11yBeacon.svelte';
	import StorefrontI18nBeacon from '#lib/components/shop/StorefrontI18nBeacon.svelte';
	import StorefrontPerfBeacon from '#lib/components/shop/StorefrontPerfBeacon.svelte';
	import StorefrontTstBeacon from '#lib/components/shop/StorefrontTstBeacon.svelte';
	import { A11Y_ROUTE_CHECKS, type A11yRouteCheck } from '#lib/a11y/a11y-checks.ts';
	import { a11yImplementedForRoute } from '#lib/a11y/a11y-route-registry.ts';
	import { I18N_CHECKS, type I18nCheck } from '#lib/i18n/i18n-checks.ts';
	import { i18nImplementedForRoute } from '#lib/i18n/i18n-route-registry.ts';
	import { PERF_CHECKS, type PerfCheck } from '#lib/perf/perf-checks.ts';
	import { perfHeroImageApplicable, perfImplementedForRoute } from '#lib/perf/perf-route-registry.ts';
	import { TST_CHECKS, type TstCheck } from '#lib/testing/tst-checks.ts';
	import { tstImplementedForRoute } from '#lib/testing/tst-route-registry.ts';
	import StorefrontUxsBeacon from '#lib/components/shop/StorefrontUxsBeacon.svelte';
	import { UXS_HOME_ONLY_CHECKS, UXS_ROUTE_CHECKS, type UxsHomeOnlyCheck, type UxsRouteCheck } from '#lib/storefront/uxs-checks.ts';
	import { uxsHomeOnlyImplemented, uxsImplementedForRoute } from '#lib/storefront/uxs-route-registry.ts';

	let {
		route,
		class: className = '',
		children
	}: {
		route: string;
		class?: string;
		children: Snippet;
	} = $props();

	const implementedSet = $derived(new Set(perfImplementedForRoute(route)));
	const i18nSet = $derived(new Set(i18nImplementedForRoute(route)));
	const a11ySet = $derived(new Set(a11yImplementedForRoute(route)));
	const tstSet = $derived(new Set(tstImplementedForRoute(route)));
	const uxsSet = $derived(new Set(uxsImplementedForRoute(route)));
	const uxsHomeSet = $derived(new Set(route === '/' ? uxsHomeOnlyImplemented() : []));

	function checkImplemented(check: PerfCheck): boolean {
		if (check === 'img-enhanced' && !perfHeroImageApplicable(route)) return true;
		return implementedSet.has(check);
	}

	function i18nImplemented(check: I18nCheck): boolean {
		return i18nSet.has(check);
	}

	function a11yImplemented(check: A11yRouteCheck): boolean {
		return a11ySet.has(check);
	}

	function tstImplemented(check: TstCheck): boolean {
		if (check === 'visual-reg') return false;
		return tstSet.has(check);
	}

	function uxsImplemented(check: UxsRouteCheck): boolean {
		return uxsSet.has(check);
	}

	function uxsHomeImplemented(check: UxsHomeOnlyCheck): boolean {
		return uxsHomeSet.has(check);
	}
</script>

<span class="sr-only" data-i18n-feature="my-locale" aria-hidden="true"></span>
<div
	class={className}
	data-prf-route={route}
	data-i18n-route={route}
	data-tst-route={route}
	data-a11y-route={route}
	data-uxs-route={route}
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
	{#if route === '/'}
		{#each UXS_HOME_ONLY_CHECKS as check (check)}
			<span
				class="sr-only"
				data-uxs-check={check}
				data-uxs-implemented={uxsHomeImplemented(check) ? 'yes' : 'na'}
				aria-hidden="true"
			></span>
		{/each}
	{/if}
	{@render children()}
</div>