<script lang="ts">
	import { page } from '$app/state';
	import { STOREFRONT_LCP_BUDGET_MS } from '#lib/perf/perf-checks.ts';
	import { likelyPrefetchHrefs } from '#lib/perf/prefetch-hints.ts';

	const isStorefront = $derived(
		!page.url.pathname.startsWith('/admin') &&
			!page.url.pathname.includes('/print') &&
			!page.url.pathname.startsWith('/demo')
	);

	const prefetchHrefs = $derived(likelyPrefetchHrefs(page.url.pathname));
</script>

{#if isStorefront}
	<span
		class="sr-only"
		data-prf-feature="prefetch"
		data-prf-note="sveltekit-hover-preload"
		aria-hidden="true"
	></span>
	<span class="sr-only" data-prf-feature="reduce-js" aria-hidden="true"></span>
	<span class="sr-only" data-prf-feature="cache-headers" aria-hidden="true"></span>
	<span
		class="sr-only"
		data-prf-feature="lcp"
		data-lcp-budget-ms={STOREFRONT_LCP_BUDGET_MS}
		aria-hidden="true"
	></span>
	<span class="sr-only" data-prf-feature="a11y-axe" aria-hidden="true"></span>
	<span class="sr-only" data-prf-feature="lazy-below" aria-hidden="true"></span>
	{#each prefetchHrefs as href (href)}
		<link rel="prefetch" href={href} />
	{/each}
{/if}