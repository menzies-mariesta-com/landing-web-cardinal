<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Cookie } from '@lucide/svelte';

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
		class="pointer-events-none fixed inset-x-0 bottom-0 z-[100] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-4"
		aria-live="polite"
	>
		<div class="c-container pointer-events-auto">
			<div
				class="c-card flex flex-col gap-4 border-border/80 p-4 shadow-lg sm:gap-5 sm:p-5"
				role="dialog"
				aria-labelledby="cookie-consent-title"
				aria-describedby="cookie-consent-summary"
			>
				<div class="flex gap-3 sm:gap-4">
					<div
						class="hidden size-10 shrink-0 items-center justify-center rounded-sm bg-brand-soft text-brand sm:flex"
						aria-hidden="true"
					>
						<Cookie class="size-5" strokeWidth={1.75} />
					</div>
					<div class="min-w-0 flex-1">
						<p id="cookie-consent-title" class="text-base font-semibold text-ink">Cookies on Cardinal</p>
						<p id="cookie-consent-summary" class="mt-1 text-sm leading-relaxed text-ink-muted">
							We use cookies to sign you in, keep your cart, and run checkout. You can also let us
							remember shopping preferences on this device.
						</p>

						<details class="group mt-3 text-sm">
							<summary
								class="inline-flex cursor-pointer list-none items-center gap-1 font-medium text-brand hover:text-brand-hover [&::-webkit-details-marker]:hidden"
							>
								<span class="underline-offset-2 group-open:underline">Compare your choices</span>
							</summary>
							<div class="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
								<div class="rounded-sm border border-border bg-surface-muted/60 p-3">
									<p class="text-xs font-semibold tracking-wide text-ink uppercase">Essential only</p>
									<ul class="mt-2 space-y-1.5 text-ink-muted">
										<li>Sign-in and session security</li>
										<li>Cart and checkout</li>
										<li>Core shop operations</li>
									</ul>
									<p class="mt-2 text-xs text-ink-muted">
										We clear preference cookies (recently viewed, compare list) and stop saving new
										ones. Display currency stays so prices stay readable.
									</p>
								</div>
								<div class="rounded-sm border border-brand/25 bg-brand-soft/50 p-3">
									<p class="text-xs font-semibold tracking-wide text-brand uppercase">Accept all</p>
									<ul class="mt-2 space-y-1.5 text-ink-muted">
										<li>Everything in essential</li>
										<li>Recently viewed items</li>
										<li>Compare list and recently viewed</li>
									</ul>
								</div>
							</div>
						</details>
					</div>
				</div>

				<div
					class="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-3 sm:border-t-0 sm:pt-0"
				>
					<button
						type="button"
						class="c-btn-secondary c-touch w-full sm:w-auto"
						disabled={busy}
						onclick={() => choose('essential')}
					>
						Essential only
					</button>
					<button
						type="button"
						class="c-btn-primary c-touch w-full sm:w-auto"
						disabled={busy}
						onclick={() => choose('all')}
					>
						Accept all
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}