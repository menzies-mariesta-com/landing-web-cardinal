<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';

	let { boxContents }: { boxContents: string | null } = $props();
	const lines = $derived(
		boxContents
			?.split('\n')
			.map((l) => l.trim())
			.filter(Boolean) ?? []
	);
</script>

{#if lines.length}
	<section class="c-container border-t border-border py-6">
		<h2 class="text-lg font-bold text-ink">{m.product_box_contents_title()}</h2>
		<ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-muted">
			{#each lines as line (line)}
				<li>{line}</li>
			{/each}
		</ul>
	</section>
{/if}