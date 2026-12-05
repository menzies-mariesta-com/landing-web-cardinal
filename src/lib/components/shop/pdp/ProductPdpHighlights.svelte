<script lang="ts">
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import * as m from '#lib/paraglide/messages.js';

	let { highlights }: { highlights: string[] } = $props();
</script>

<InnovationUxMarkers theme="lineage-editorial-chips" />
{#if highlights.length}
	<div class="text-sm text-ink">
		<h2 class="font-bold">{m.product_about_item()}</h2>
		<ul class="mt-2 list-disc space-y-1.5 pl-5 text-ink-muted marker:text-ink">
			{#each highlights as line (line)}
				<li>{line}</li>
			{/each}
		</ul>
	</div>
{/if}