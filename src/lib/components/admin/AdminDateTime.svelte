<script lang="ts">
	import { formatAdminDateTime } from '#lib/admin/datetime.ts';

	let {
		value,
		class: className = 'text-xs text-ink-muted'
	}: {
		value: Date | string | number;
		class?: string;
	} = $props();
</script>

<time datetime={new Date(value).toISOString()} class={className} data-adm-feature="datetime-local">
	{formatAdminDateTime(value)}
</time>