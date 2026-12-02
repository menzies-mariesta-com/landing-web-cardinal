<script lang="ts">
	import { MARIESTA_SUPPORT_EMAIL, STORE_RETURN_WINDOW_DAYS } from '#lib/domain/policies.ts';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<aside
	class="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border bg-surface-muted/80 px-4 py-2 text-xs text-ink-muted {compact
		? 'justify-center'
		: 'c-container'}"
	aria-label="Shopping trust and support"
>
	<a class="min-h-11 inline-flex items-center gap-1.5 text-ink no-underline hover:text-brand" href="/returns">
		<span class="font-semibold text-brand">{STORE_RETURN_WINDOW_DAYS}-day</span>
		returns
	</a>
	<span class="hidden sm:inline text-border" aria-hidden="true">·</span>
	<a class="min-h-11 inline-flex items-center gap-1.5 no-underline hover:text-brand" href="/contact">Contact support</a>
	<span class="hidden sm:inline text-border" aria-hidden="true">·</span>
	<a
		class="min-h-11 inline-flex items-center gap-1.5 truncate no-underline hover:text-brand"
		href={`mailto:${MARIESTA_SUPPORT_EMAIL}`}
	>
		{MARIESTA_SUPPORT_EMAIL}
	</a>
</aside>