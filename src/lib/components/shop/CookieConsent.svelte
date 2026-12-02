<script lang="ts">
	import { invalidateAll } from '$app/navigation';

	let { consent = '' }: { consent?: '' | 'all' | 'essential' } = $props();
	let busy = $state(false);

	async function choose(choice: 'all' | 'essential') {
		if (busy) return;
		busy = true;
		try {
			await fetch('/api/shop/consent', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ choice })
			});
			await invalidateAll();
		} finally {
			busy = false;
		}
	}
</script>

{#if !consent}
	<div
		class="fixed inset-x-0 bottom-0 z-[100] border-t border-border bg-surface p-4 shadow-lg"
		role="dialog"
		aria-label="Cookie preferences"
	>
		<div class="c-container flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="max-w-2xl text-sm text-ink-muted">
				<p class="font-semibold text-ink">Cookies on Cardinal</p>
				<p class="mt-1">
					We always use cookies needed to sign in, keep your cart, and run the shop. If you accept
					<strong class="text-ink">all cookies</strong>, we also remember recently viewed items, your compare
					list, and display currency. If you choose <strong class="text-ink">essential only</strong>, we
					clear those preference cookies and stop writing new ones.
				</p>
			</div>
			<div class="flex shrink-0 flex-wrap gap-2">
				<button type="button" class="c-btn-secondary c-btn-sm" disabled={busy} onclick={() => choose('essential')}>
					Essential only
				</button>
				<button type="button" class="c-btn-primary c-btn-sm" disabled={busy} onclick={() => choose('all')}>
					Accept all
				</button>
			</div>
		</div>
	</div>
{/if}