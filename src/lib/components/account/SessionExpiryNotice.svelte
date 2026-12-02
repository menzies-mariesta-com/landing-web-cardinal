<script lang="ts">
	let {
		expiresAt
	}: {
		expiresAt: Date | string | null | undefined;
	} = $props();

	const msLeft = $derived.by(() => {
		if (!expiresAt) return null;
		const t = expiresAt instanceof Date ? expiresAt.getTime() : new Date(expiresAt).getTime();
		return t - Date.now();
	});

	const showWarning = $derived(msLeft !== null && msLeft > 0 && msLeft < 1000 * 60 * 30);
	const label = $derived.by(() => {
		if (msLeft === null || msLeft <= 0) return null;
		const minutes = Math.ceil(msLeft / (1000 * 60));
		return minutes < 60 ? `Session expires in about ${minutes} minutes.` : 'Session expires later today.';
	});
</script>

{#if showWarning && label}
	<div
		class="mb-4 rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950"
		role="status"
		data-uxa-feature="session-feedback"
	>
		{label}
		<a class="ml-1 font-medium text-brand underline" href="/login?redirect=/account">Refresh sign-in</a>
	</div>
{/if}