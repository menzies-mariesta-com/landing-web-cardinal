<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		formId,
		label = 'Save changes',
		extra
	}: {
		formId: string;
		label?: string;
		extra?: Snippet;
	} = $props();
</script>

<div
	class="adm-sticky-save sticky bottom-0 z-10 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 py-3 backdrop-blur-sm"
	data-adm-feature="sticky-save"
>
	{#if extra}
		{@render extra()}
	{:else}
		<p class="min-w-0 flex-1 text-xs leading-snug text-ink-muted">
			Unsaved changes stay on this page until you save.
		</p>
	{/if}
	<button type="submit" form={formId} class="c-btn-primary c-btn-sm shrink-0">{label}</button>
</div>