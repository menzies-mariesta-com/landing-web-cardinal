<script lang="ts">
	let {
		title = 'Nothing here yet',
		message,
		href,
		linkLabel = 'Get started'
	}: {
		title?: string;
		message?: string;
		href?: string;
		linkLabel?: string;
	} = $props();
</script>

<div
	class="c-card flex flex-col items-center gap-3 p-10 text-center"
	data-adm-feature="empty-queue"
>
	<p class="text-sm font-semibold text-ink">{title}</p>
	{#if message}
		<p class="max-w-md text-sm text-ink-muted">{message}</p>
	{/if}
	{#if href}
		<a class="c-btn-primary c-btn-sm no-underline" {href}>{linkLabel}</a>
	{/if}
</div>