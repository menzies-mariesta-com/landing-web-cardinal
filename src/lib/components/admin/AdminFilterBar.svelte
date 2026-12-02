<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';

	let {
		placeholder = 'Search…',
		param = 'q',
		extra,
		children
	}: {
		placeholder?: string;
		param?: string;
		extra?: Snippet;
		children?: Snippet;
	} = $props();

	const value = $derived(page.url.searchParams.get(param) ?? '');
</script>

<form
	method="get"
	class="mb-4 flex flex-wrap items-end gap-2"
	data-adm-feature="filters"
	role="search"
>
	<label class="min-w-[12rem] flex-1 text-xs font-medium text-ink-muted">
		Filter
		<input
			class="c-input mt-1"
			type="search"
			name={param}
			{placeholder}
			value={value}
			data-adm-filter-search
		/>
	</label>
	<button type="submit" class="c-btn-secondary c-btn-sm">Apply</button>
	{#if value}
		<a class="c-btn-ghost c-btn-sm text-ink-muted" href={page.url.pathname}>Clear</a>
	{/if}
	{#if extra}
		{@render extra()}
	{/if}
	{#if children}
		{@render children()}
	{/if}
</form>