<script lang="ts">
	import { toasts } from '#lib/ui/toast.svelte.ts';

	let {
		label,
		undoLabel = 'Undo',
		delayMs = 4000,
		onsubmit,
		children
	}: {
		label: string;
		undoLabel?: string;
		delayMs?: number;
		onsubmit: () => void;
		children?: import('svelte').Snippet;
	} = $props();

	let timer: ReturnType<typeof setTimeout> | null = $state(null);
	let pending = $state(false);

	function clearTimer() {
		if (timer) {
			clearTimeout(timer);
			timer = null;
		}
	}

	function schedule() {
		clearTimer();
		pending = true;
		const id = crypto.randomUUID();
		toasts.push({
			id,
			variant: 'info',
			title: label,
			message: `Applying in ${delayMs / 1000}s…`,
			actionLabel: undoLabel,
			onAction: () => {
				clearTimer();
				pending = false;
			}
		});
		timer = setTimeout(() => {
			pending = false;
			onsubmit();
		}, delayMs);
	}
</script>

<div data-adm-feature="undo-soft">
	{#if children}
		<button type="button" class="c-btn-secondary c-btn-sm" disabled={pending} onclick={schedule}>
			{@render children()}
		</button>
	{:else}
		<button type="button" class="c-btn-secondary c-btn-sm" disabled={pending} onclick={schedule}>{label}</button>
	{/if}
</div>