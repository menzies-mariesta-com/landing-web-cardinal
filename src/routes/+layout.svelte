<script lang="ts">
	import './layout.css';
	import { navigating, page } from '$app/state';
	import PageSectionSkeleton from '#lib/components/shop/PageSectionSkeleton.svelte';
	import { navSkeletonForPath } from '#lib/storefront/nav-skeleton.ts';
	import FormToastBridge from '#lib/components/ui/FormToastBridge.svelte';
	import ToastHost from '#lib/components/ui/ToastHost.svelte';
	import ShopHeader from '#lib/components/shop/ShopHeader.svelte';
	import ShopFooter from '#lib/components/shop/ShopFooter.svelte';
	import CookieConsent from '#lib/components/shop/CookieConsent.svelte';
	import SkipToMain from '#lib/components/shop/SkipToMain.svelte';
	import StorefrontA11yGlobals from '#lib/components/shop/StorefrontA11yGlobals.svelte';
	import StorefrontPerfGlobals from '#lib/components/shop/StorefrontPerfGlobals.svelte';
	import { trackEvent } from '#lib/analytics/client.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	$effect(() => {
		if (data.cookieConsent === 'all') {
			trackEvent('page_view', { path: page.url.pathname });
		}
	});
	// PRF reduce-js: analytics runs only after explicit consent (non-critical path).

	const isAdminRoute = $derived(page.url.pathname.startsWith('/admin'));
	const isBarePrintRoute = $derived(page.url.pathname.includes('/print'));

	const navSkeletonVariant = $derived(
		navigating?.to?.url.pathname ? navSkeletonForPath(navigating.to.url.pathname) : null
	);
</script>

<svelte:head>
	<link rel="icon" href="/cardinal-logo.jpeg" type="image/jpeg" />
	<link rel="apple-touch-icon" href="/cardinal-logo.jpeg" />
</svelte:head>

<FormToastBridge />
<ToastHost />
<StorefrontPerfGlobals />
<StorefrontA11yGlobals />

{#if isAdminRoute || isBarePrintRoute}
	{@render children()}
{:else}
	<div class="flex min-h-dvh min-w-0 flex-col overflow-x-clip">
		<SkipToMain />
		<ShopHeader
			cartCount={data.cartCount}
			compareCount={data.compareCount}
			user={data.user}
			isAdmin={data.isAdmin}
			displayCurrency={data.displayCurrency}
			catalogBaseCurrency={data.catalogBaseCurrency}
			multiCurrencyEnabled={data.multiCurrencyEnabled}
			categoryTree={data.categoryTree}
		/>
		<CookieConsent consent={data.cookieConsent} />
		<main id="main-content" tabindex="-1" class="min-w-0 flex-1 overflow-x-clip">
			{#if navSkeletonVariant}
				<PageSectionSkeleton variant={navSkeletonVariant} />
			{:else}
				{@render children()}
			{/if}
		</main>
		<ShopFooter categoryTree={data.categoryTree} />
	</div>
{/if}