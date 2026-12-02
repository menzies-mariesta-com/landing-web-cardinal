<script lang="ts">
	let online = $state(true);

	$effect(() => {
		if (typeof window === 'undefined') return;
		online = navigator.onLine;
		const on = () => {
			online = true;
		};
		const off = () => {
			online = false;
		};
		window.addEventListener('online', on);
		window.addEventListener('offline', off);
		return () => {
			window.removeEventListener('online', on);
			window.removeEventListener('offline', off);
		};
	});
</script>

{#if !online}
	<div
		class="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950"
		role="status"
		aria-live="polite"
	>
		You appear to be offline. Some prices and inventory may be out of date until you reconnect.
	</div>
{/if}