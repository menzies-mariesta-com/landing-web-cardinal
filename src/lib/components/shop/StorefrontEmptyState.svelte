<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		description,
		primaryHref,
		primaryLabel,
		secondaryHref,
		secondaryLabel,
		children
	}: {
		title: string;
		description: string;
		primaryHref?: string;
		primaryLabel?: string;
		secondaryHref?: string;
		secondaryLabel?: string;
		children?: Snippet;
	} = $props();
</script>

<div class="c-card mx-auto max-w-lg p-8 text-center" role="status">
	<h2 class="text-lg font-semibold text-ink">{title}</h2>
	<p class="mt-2 text-sm text-ink-muted">{description}</p>
	{#if children}
		<div class="mt-4">{@render children()}</div>
	{/if}
	{#if primaryHref && primaryLabel}
		<div class="mt-6 flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
			<a href={primaryHref} class="c-btn-primary c-touch inline-flex justify-center">{primaryLabel}</a>
			{#if secondaryHref && secondaryLabel}
				<a href={secondaryHref} class="c-btn-secondary c-touch inline-flex justify-center">{secondaryLabel}</a>
			{/if}
		</div>
	{/if}
</div>