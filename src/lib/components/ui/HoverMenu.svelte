<script lang="ts">
	import type { Snippet } from 'svelte';

	const CLOSE_DELAY_MS = 320;
	const OPEN_DELAY_MS = 60;

	let {
		align = 'left' as 'left' | 'right',
		panelClass = '',
		trigger,
		menu
	}: {
		align?: 'left' | 'right';
		panelClass?: string;
		trigger: Snippet;
		menu: Snippet;
	} = $props();

	let open = $state(false);
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let openTimer: ReturnType<typeof setTimeout> | undefined;
	let rootEl = $state<HTMLDivElement | null>(null);
	const menuId = `hover-menu-${Math.random().toString(36).slice(2, 9)}`;

	function clearTimers() {
		if (closeTimer) clearTimeout(closeTimer);
		if (openTimer) clearTimeout(openTimer);
		closeTimer = undefined;
		openTimer = undefined;
	}

	function openNow() {
		clearTimers();
		open = true;
	}

	function scheduleOpen() {
		clearTimers();
		openTimer = setTimeout(openNow, OPEN_DELAY_MS);
	}

	function scheduleClose() {
		clearTimers();
		closeTimer = setTimeout(() => {
			open = false;
		}, CLOSE_DELAY_MS);
	}

	function onFocusIn() {
		scheduleOpen();
	}

	function onFocusOut(e: FocusEvent) {
		const next = e.relatedTarget as Node | null;
		if (next && rootEl?.contains(next)) return;
		scheduleClose();
	}

	function onPanelEnter() {
		clearTimers();
		open = true;
	}

	function closeMenu(focusTrigger = true) {
		open = false;
		if (focusTrigger) rootEl?.querySelector('button')?.focus();
	}

	$effect(() => {
		const el = rootEl;
		if (!el) return;
		const btn = el.querySelector('button');
		if (!btn) return;
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		btn.setAttribute('aria-haspopup', 'menu');
		btn.setAttribute('aria-controls', menuId);
	});

	$effect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				closeMenu(true);
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={rootEl}
	class="relative"
	onmouseenter={scheduleOpen}
	onmouseleave={scheduleClose}
	onfocusin={onFocusIn}
	onfocusout={onFocusOut}
	onkeydown={(e) => {
		if (!(e.target instanceof HTMLButtonElement)) return;
		if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
			e.preventDefault();
			openNow();
		}
	}}
>
	{@render trigger()}
	{#if open}
		<!-- Bridge keeps hover while moving from trigger to panel -->
		<div
			class="absolute top-full z-50 {align === 'right' ? 'right-0' : 'left-0'} pt-1"
			onmouseenter={onPanelEnter}
			onmouseleave={scheduleClose}
			role="presentation"
		>
			<div
				id={menuId}
				class="rounded-sm border border-border bg-surface text-ink shadow-lg {panelClass}"
				role="menu"
			>
				{@render menu()}
			</div>
		</div>
	{/if}
</div>