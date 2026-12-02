<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let open = $state(false);
	let pendingG = $state(false);

	onMount(() => {
		const onKey = (e: KeyboardEvent) => {
			const target = e.target as HTMLElement | null;
			const inField =
				target &&
				(target.tagName === 'INPUT' ||
					target.tagName === 'TEXTAREA' ||
					target.tagName === 'SELECT' ||
					target.isContentEditable);
			if (e.key === 'Escape' && open) {
				open = false;
				e.preventDefault();
				return;
			}
			if (inField && e.key !== 'Escape') return;
			if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
				open = !open;
				e.preventDefault();
				return;
			}
			if (e.key === '/') {
				const search = document.querySelector<HTMLInputElement>('[data-adm-filter-search]');
				if (search) {
					search.focus();
					e.preventDefault();
				}
				return;
			}
			if (e.key === 'g' && !e.ctrlKey && !e.metaKey) {
				pendingG = true;
				window.setTimeout(() => {
					pendingG = false;
				}, 1200);
				return;
			}
			if (pendingG && e.key === 'o') {
				pendingG = false;
				void goto('/admin/orders');
				e.preventDefault();
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<div data-adm-feature="keyboard" class="text-xs text-ink-muted">
	<button type="button" class="c-btn-ghost c-btn-sm text-ink-muted" onclick={() => (open = true)}>
		Keyboard shortcuts (?)
	</button>
</div>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
		role="presentation"
		onclick={() => (open = false)}
	>
		<div
			class="c-card max-w-md space-y-3 p-5 shadow-lg"
			role="dialog"
			aria-modal="true"
			aria-labelledby="adm-kbd-title"
			tabindex="-1"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
		>
			<h2 id="adm-kbd-title" class="text-sm font-bold text-ink">Admin keyboard shortcuts</h2>
			<ul class="space-y-2 text-sm text-ink-muted">
				<li><kbd class="rounded bg-surface-muted px-1">/</kbd> Focus list search</li>
				<li><kbd class="rounded bg-surface-muted px-1">g</kbd> then <kbd class="rounded bg-surface-muted px-1">o</kbd> Go to orders</li>
				<li><kbd class="rounded bg-surface-muted px-1">?</kbd> Toggle this help</li>
				<li><kbd class="rounded bg-surface-muted px-1">Esc</kbd> Close dialogs</li>
			</ul>
			<button type="button" class="c-btn-secondary c-btn-sm" onclick={() => (open = false)}>Close</button>
		</div>
	</div>
{/if}