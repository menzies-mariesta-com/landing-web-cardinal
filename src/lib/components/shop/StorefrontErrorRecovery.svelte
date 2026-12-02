<script lang="ts">
	import { invalidateAll } from '$app/navigation';

	let {
		title = 'Something went wrong',
		message = 'We could not load this page.',
		status
	}: {
		title?: string;
		message?: string;
		status?: number;
	} = $props();

	let retrying = $state(false);

	async function retry() {
		retrying = true;
		try {
			await invalidateAll();
		} finally {
			retrying = false;
		}
	}
</script>

<div class="c-container max-w-lg py-16">
	<div class="c-card p-8 text-center" role="alert">
		<h1 class="text-xl font-bold text-ink">{title}</h1>
		{#if status}
			<p class="mt-1 text-xs text-ink-muted">Error {status}</p>
		{/if}
		<p class="mt-3 text-sm text-ink-muted">{message}</p>
		<div class="mt-6 flex flex-col items-stretch gap-2 sm:flex-row sm:justify-center">
			<button type="button" class="c-btn-primary c-touch" disabled={retrying} onclick={retry}>
				{retrying ? 'Retrying…' : 'Try again'}
			</button>
			<a href="/" class="c-btn-secondary c-touch inline-flex justify-center">Back to home</a>
		</div>
	</div>
</div>