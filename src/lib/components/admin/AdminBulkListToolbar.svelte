<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		ids,
		selected,
		onselectedchange,
		label = 'rows',
		actions
	}: {
		ids: readonly (string | number)[];
		selected: Set<string>;
		onselectedchange: (next: Set<string>) => void;
		label?: string;
		actions?: Snippet<[{ selected: Set<string> }]>;
	} = $props();

	const allChecked = $derived(ids.length > 0 && ids.every((id) => selected.has(String(id))));
	const someChecked = $derived(ids.some((id) => selected.has(String(id))));

	function toggleAll() {
		if (allChecked) {
			onselectedchange(new Set());
		} else {
			onselectedchange(new Set(ids.map(String)));
		}
	}

</script>

<div
	class="mb-3 flex flex-wrap items-center gap-3 rounded-sm border border-border bg-surface-muted/60 px-3 py-2 text-sm"
	data-adm-feature="bulk-actions"
>
	<label class="flex items-center gap-2 text-xs font-medium text-ink-muted">
		<input
			type="checkbox"
			class="size-4 rounded border-border"
			checked={allChecked}
			indeterminate={someChecked && !allChecked}
			onchange={toggleAll}
		/>
		Select all {label}
	</label>
	{#if selected.size > 0}
		<span class="c-badge">{selected.size} selected</span>
		{#if actions}
			{@render actions({ selected })}
		{/if}
	{/if}
</div>