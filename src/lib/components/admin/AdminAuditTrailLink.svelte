<script lang="ts">
	import { formatAdminDateTime } from '#lib/admin/datetime.ts';
	import type { Snippet } from 'svelte';

	let {
		actor,
		when,
		href = '/admin/audit',
		children
	}: {
		actor?: string | null;
		when?: Date | string | number | null;
		href?: string;
		children?: Snippet;
	} = $props();
</script>

<p class="text-xs text-ink-muted" data-adm-feature="audit-trail">
	{#if children}
		{@render children()}
	{:else}
		Changes are logged in the
		<a class="text-brand underline" {href}>audit log</a>.
		{#if actor}
			Last actor: <span class="font-medium text-ink">{actor}</span>.
		{/if}
		{#if when}
			<span class="text-ink-muted">({formatAdminDateTime(when)})</span>
		{/if}
	{/if}
</p>