<script lang="ts">
	import { toasts } from '#lib/ui/toast.svelte.ts';
	import { CheckCircle2, Info, X, XCircle } from '@lucide/svelte';
</script>

<div
	class="pointer-events-none fixed right-4 bottom-4 z-[200] flex w-[min(100%,22rem)] flex-col gap-2"
	aria-live="polite"
	aria-relevant="additions"
>
	{#each toasts.items as t (t.id)}
		<div
			class="pointer-events-auto flex gap-3 rounded-sm border border-border bg-surface p-4 shadow-lg ring-1 ring-black/5 motion-safe:animate-in"
			role="status"
		>
			<span class="mt-0.5 shrink-0" aria-hidden="true">
				{#if t.variant === 'success'}
					<CheckCircle2 size={20} class="text-green-700" />
				{:else if t.variant === 'error'}
					<XCircle size={20} class="text-red-600" />
				{:else}
					<Info size={20} class="text-brand" />
				{/if}
			</span>
			<div class="min-w-0 flex-1">
				<p class="text-sm font-semibold text-ink">{t.title}</p>
				{#if t.message}
					<p class="mt-0.5 text-sm leading-snug text-ink-muted">{t.message}</p>
				{/if}
				{#if t.actionLabel && t.onAction}
					<button
						type="button"
						class="c-btn-ghost c-btn-sm mt-2 px-0 text-brand"
						onclick={() => {
							t.onAction?.();
							toasts.dismiss(t.id);
						}}
					>
						{t.actionLabel}
					</button>
				{/if}
			</div>
			<button
				type="button"
				class="c-btn-ghost -m-1 shrink-0 self-start p-1 text-ink-muted"
				aria-label="Dismiss"
				onclick={() => toasts.dismiss(t.id)}
			>
				<X size={16} />
			</button>
		</div>
	{/each}
</div>

<style>
	@keyframes toast-in {
		from {
			opacity: 0;
			transform: translateY(0.5rem);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.motion-safe\:animate-in {
		animation: toast-in 220ms ease-out;
	}
</style>