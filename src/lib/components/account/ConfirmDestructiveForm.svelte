<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		action,
		method = 'post' as const,
		confirmLabel,
		confirmPhrase,
		submitLabel,
		children,
		hidden
	}: {
		action?: string;
		method?: 'post' | 'GET';
		confirmLabel?: string;
		confirmPhrase: string;
		submitLabel: string;
		children?: Snippet;
		hidden?: Snippet;
	} = $props();

	let armed = $state(false);
	let typed = $state('');

	const canSubmit = $derived(armed && typed.trim().toUpperCase() === confirmPhrase.toUpperCase());
</script>

<form
	{method}
	{action}
	class="space-y-2"
	data-uxa-feature="confirm-destructive"
	onsubmit={(e) => {
		if (!canSubmit) {
			e.preventDefault();
			armed = true;
		}
	}}
>
	{@render hidden?.()}
	{#if children}
		{@render children()}
	{/if}
	{#if !armed}
		<button type="button" class="c-btn-ghost text-sm text-red-800" onclick={() => (armed = true)}>
			{submitLabel}
		</button>
	{:else}
		<p class="text-xs text-ink-muted">
			{confirmLabel ?? `Type ${confirmPhrase} to confirm.`}
		</p>
		<label class="block text-xs text-ink-muted">
			Confirmation
			<input
				class="c-input mt-1 font-mono"
				type="text"
				name="confirm"
				autocomplete="off"
				bind:value={typed}
				aria-describedby="destructive-hint"
			/>
		</label>
		<p id="destructive-hint" class="sr-only">
			Type {confirmPhrase} exactly to enable the destructive action.
		</p>
		<button type="submit" class="c-btn-secondary c-btn-sm text-red-800" disabled={!canSubmit}>
			{submitLabel}
		</button>
		<button type="button" class="c-btn-ghost c-btn-sm" onclick={() => ((armed = false), (typed = ''))}>
			Cancel
		</button>
	{/if}
</form>