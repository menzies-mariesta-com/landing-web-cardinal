<script lang="ts">
	import { ChevronDown } from '@lucide/svelte';
	import { tick } from 'svelte';

	const CLOSE_DELAY_MS = 320;
	const OPEN_DELAY_MS = 60;

	export type HoverSelectOption = { value: string; label: string };

	let {
		name,
		value = $bindable<string | number | undefined>(),
		options,
		placeholder,
		required = false,
		disabled = false,
		class: className = '',
		panelClass = '',
		id,
		onselect
	}: {
		name?: string;
		value?: string | number | undefined;
		options: HoverSelectOption[];
		placeholder?: string;
		required?: boolean;
		disabled?: boolean;
		class?: string;
		panelClass?: string;
		id?: string;
		onselect?: (value: string) => void;
	} = $props();

	let open = $state(false);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let openTimer: ReturnType<typeof setTimeout> | undefined;
	let rootEl = $state<HTMLDivElement | null>(null);
	let listId = $derived(id ? `${id}-list` : `hover-select-${name ?? 'list'}`);

	const stringValue = $derived(value === undefined || value === null ? '' : String(value));

	const selectedLabel = $derived.by(() => {
		const hit = options.find((o) => o.value === stringValue);
		if (hit) return hit.label;
		return placeholder ?? 'Choose…';
	});

	function clearTimers() {
		if (closeTimer) clearTimeout(closeTimer);
		if (openTimer) clearTimeout(openTimer);
		closeTimer = undefined;
		openTimer = undefined;
	}

	function openMenu() {
		if (disabled) return;
		clearTimers();
		open = true;
	}

	function scheduleOpen() {
		if (disabled) return;
		clearTimers();
		openTimer = setTimeout(openMenu, OPEN_DELAY_MS);
	}

	function scheduleClose() {
		clearTimers();
		closeTimer = setTimeout(() => {
			open = false;
		}, CLOSE_DELAY_MS);
	}

	function onRootLeave(e: MouseEvent) {
		const next = e.relatedTarget as Node | null;
		if (next && rootEl?.contains(next)) return;
		scheduleClose();
	}

	function pick(next: string) {
		if (required && next === '') return;
		value = next;
		onselect?.(next);
		open = false;
		clearTimers();
	}

	function onTriggerKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			open = !open;
		} else if (e.key === 'Escape') {
			open = false;
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			open = true;
		}
	}

	$effect(() => {
		if (!open) return;
		tick().then(() => {
			const first = rootEl?.querySelector<HTMLElement>('[data-option]');
			first?.focus();
		});
	});
</script>

{#if name}
	<input type="hidden" {name} value={stringValue} {required} />
{/if}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={rootEl}
	class="relative {open ? 'z-50' : ''} {className}"
	onmouseenter={scheduleOpen}
	onmouseleave={onRootLeave}
>
	<button
		type="button"
		class="c-select flex w-full items-center justify-between gap-2 text-left"
		{id}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls={listId}
		{disabled}
		onclick={() => {
			if (open) scheduleClose();
			else openMenu();
		}}
		onkeydown={onTriggerKeydown}
	>
		<span class="min-w-0 truncate {stringValue === '' && placeholder ? 'text-ink-muted' : ''}">
			{selectedLabel}
		</span>
		<ChevronDown size={16} class="shrink-0 transition {open ? 'rotate-180' : ''}" aria-hidden="true" />
	</button>

	{#if open}
		<div
			class="absolute top-full right-0 left-0 z-50 min-w-full pt-1 {panelClass}"
			onmouseenter={() => {
				clearTimers();
				open = true;
			}}
			onmouseleave={onRootLeave}
			role="presentation"
		>
			<ul
				id={listId}
				class="min-w-[10rem] max-h-60 overflow-y-auto rounded-sm border border-border bg-surface py-1 text-sm shadow-lg"
				role="listbox"
				tabindex="-1"
			>
				{#if placeholder !== undefined}
					<li role="presentation">
						<button
							type="button"
							class="block w-full px-3 py-2 text-left text-ink-muted hover:bg-surface-muted"
							role="option"
							aria-selected={stringValue === ''}
							data-option
							onclick={() => pick('')}
						>
							{placeholder}
						</button>
					</li>
				{/if}
				{#each options as opt (opt.value)}
					<li role="presentation">
						<button
							type="button"
							class="block w-full px-3 py-2 text-left hover:bg-surface-muted
								{opt.value === stringValue ? 'bg-brand-soft font-medium text-brand' : 'text-ink'}"
							role="option"
							aria-selected={opt.value === stringValue}
							data-option
							onclick={() => pick(opt.value)}
						>
							{opt.label}
						</button>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>