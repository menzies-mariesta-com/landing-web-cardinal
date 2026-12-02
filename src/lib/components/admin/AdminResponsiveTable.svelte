<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		mobile,
		children
	}: {
		/** Card stack for narrow viewports */
		mobile?: Snippet;
		children: Snippet;
	} = $props();
</script>

<div class="space-y-4" data-adm-feature="responsive-table">
	<div class="c-card hidden overflow-x-auto md:block">
		{@render children()}
	</div>
	{#if mobile}
		<div class="space-y-3 md:hidden">
			{@render mobile()}
		</div>
	{:else}
		<div class="c-card overflow-x-auto md:hidden">
			{@render children()}
		</div>
	{/if}
</div>