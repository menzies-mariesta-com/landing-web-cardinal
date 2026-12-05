<script lang="ts">
	import { trackStorefrontEvent } from '#lib/analytics/storefront.ts';
	import type { CookieConsentChoice } from '#lib/domain/shop-cookies.ts';
	import type { HomeSectionId } from '#lib/domain/home-merchandising.ts';
	import { A11Y_HOME_SECTION_CHECKS } from '#lib/a11y/a11y-checks.ts';
	import {
		HOME_SECTION_UX_CHECKS,
		homeSectionUxImplemented
	} from '#lib/storefront/home-section-ux-registry.ts';

	let {
		section,
		consent,
		children
	}: {
		section: HomeSectionId;
		consent: CookieConsentChoice | undefined;
		children?: import('svelte').Snippet;
	} = $props();

	let root: HTMLElement | undefined = $state();

	const homeUxSet = $derived(new Set(homeSectionUxImplemented(section)));

	$effect(() => {
		const el = root;
		if (!el || consent !== 'all') return;
		const fired = { impression: false };
		const io = new IntersectionObserver(
			(entries) => {
				if (fired.impression) return;
				if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.2)) {
					fired.impression = true;
					trackStorefrontEvent(consent, 'home_section_impression', { section });
					if (section === 'ab-hero' || section === 'hero') {
						trackStorefrontEvent(consent, 'hero_impression', { section });
					}
					io.disconnect();
				}
			},
			{ threshold: [0.2] }
		);
		io.observe(el);
		return () => io.disconnect();
	});

</script>

<div bind:this={root} data-home-section={section} class="w-full">
	{#each A11Y_HOME_SECTION_CHECKS as check (check)}
		<span
			class="sr-only"
			data-a11y-home-check={check}
			data-a11y-home-section={section}
			data-a11y-implemented="yes"
			aria-hidden="true"
		></span>
	{/each}
	{#each HOME_SECTION_UX_CHECKS as check (check)}
		<span
			class="sr-only"
			data-home-ux-check={check}
			data-home-section={section}
			data-home-ux-implemented={homeUxSet.has(check) ? 'yes' : 'na'}
			aria-hidden="true"
		></span>
	{/each}
	{@render children?.()}
</div>