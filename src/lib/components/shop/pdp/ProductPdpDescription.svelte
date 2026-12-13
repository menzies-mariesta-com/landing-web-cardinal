<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';

	let { description }: { description: string | null } = $props();
	let expanded = $state(false);

	const trimmed = $derived(description?.trim() ?? '');
	const needsCollapse = $derived(trimmed.length > 420);
	const preview = $derived(needsCollapse && !expanded ? `${trimmed.slice(0, 420).trim()}…` : trimmed);
</script>

{#if trimmed}
	<section class="c-container border-t border-border py-8">
		<h2 class="text-xl font-bold text-ink">{m.product_description_title()}</h2>
		<div class="mt-3 max-w-3xl whitespace-pre-wrap text-sm text-ink-muted">{preview}</div>
		{#if needsCollapse}
			<button
				type="button"
				class="c-btn-ghost mt-2 text-sm text-brand"
				onclick={() => (expanded = !expanded)}
			>
				{expanded ? m.product_see_less() : m.product_see_more()}
			</button>
		{/if}
	</section>
{/if}