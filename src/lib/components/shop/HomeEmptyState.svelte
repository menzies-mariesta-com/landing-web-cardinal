<script lang="ts">
	let {
		title,
		message,
		primaryHref = '/search',
		primaryLabel = 'Browse catalog'
	}: {
		title: string;
		message: string;
		primaryHref?: string;
		primaryLabel?: string;
	} = $props();
</script>

<div
	class="flex min-h-[8rem] flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-surface-muted/60 px-4 py-8 text-center"
	role="status"
>
	<p class="text-sm font-semibold text-ink">{title}</p>
	<p class="max-w-md text-sm text-ink-muted">{message}</p>
	<a class="c-btn-secondary min-h-11 min-w-[11rem] px-4 py-2.5" href={primaryHref}>{primaryLabel}</a>
</div>