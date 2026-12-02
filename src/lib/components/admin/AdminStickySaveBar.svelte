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
	class="sticky bottom-0 z-10 -mx-6 mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface/95 px-6 py-3 backdrop-blur-sm"
	data-adm-feature="sticky-save"
>
	{#if extra}
		{@render extra()}
	{:else}
		<span class="text-xs text-ink-muted">Unsaved changes stay on this page until you save.</span>
	{/if}
	<button type="submit" form={formId} class="c-btn-primary c-btn-sm">{label}</button>
</div>