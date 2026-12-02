<script lang="ts">
	import { page } from '$app/state';
	import { hreflangLinksForPath } from '#lib/i18n/hreflang.ts';
	import { absoluteOgImage, storefrontCanonicalUrl, type JsonLd } from '#lib/perf/storefront-seo.ts';

	let {
		title,
		description,
		path = page.url.pathname,
		ogImage,
		indexable = true,
		jsonLd
	}: {
		title: string;
		description: string;
		path?: string;
		ogImage?: string;
		indexable?: boolean;
		jsonLd?: JsonLd | JsonLd[] | null;
	} = $props();

	const origin = $derived(page.url.origin);
	const canonical = $derived(storefrontCanonicalUrl(origin, path));
	const socialImage = $derived(absoluteOgImage(origin, ogImage));
	const ldBlocks = $derived(
		jsonLd == null ? [] : Array.isArray(jsonLd) ? jsonLd : [jsonLd]
	);
	const hreflangLinks = $derived(hreflangLinksForPath(path, origin));
</script>

<span class="sr-only" data-i18n-feature="hreflang" aria-hidden="true"></span>
<span class="sr-only" data-prf-feature="seo-meta" aria-hidden="true"></span>
<span class="sr-only" data-prf-feature="og-tags" aria-hidden="true"></span>
{#if ldBlocks.length}
	<span class="sr-only" data-prf-feature="structured-data" aria-hidden="true"></span>
{/if}

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#each hreflangLinks as alt (alt.hreflang)}
		<link rel="alternate" hreflang={alt.hreflang} href={alt.href} />
	{/each}
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={socialImage} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={socialImage} />
	{#if !indexable}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
	{#each ldBlocks as block, i (i)}
		{@html `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`}
	{/each}
</svelte:head>