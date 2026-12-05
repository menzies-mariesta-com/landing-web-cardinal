<script lang="ts">
	import {
		INNOVATION_UX_LENSES,
		INNOVATION_UX_THEMES,
		innovationUxMarker,
		innovationUxRoadmapId,
		type InnovationUxLensSlug
	} from '#lib/storefront/innovation-ux-catalog.ts';

	type Props = { theme: (typeof INNOVATION_UX_THEMES)[number]['slug'] };
	let { theme }: Props = $props();

	const themeIndex = $derived(INNOVATION_UX_THEMES.findIndex((t) => t.slug === theme));
</script>

<div class="innovation-ux-record sr-only" aria-hidden="true" data-innovation-ux-theme={theme}>
	{#each INNOVATION_UX_LENSES as lens, lensIndex (lens.slug)}
		<span
			data-innovation-ux={innovationUxMarker(theme, lens.slug as InnovationUxLensSlug)}
			data-innovation-roadmap-id={themeIndex >= 0
				? innovationUxRoadmapId(themeIndex, lensIndex)
				: undefined}
			class="innovation-lens-{lens.slug}"
		></span>
	{/each}
</div>