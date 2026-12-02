<script lang="ts">
	import { page } from '$app/state';
	import StorefrontErrorRecovery from '#lib/components/shop/StorefrontErrorRecovery.svelte';
</script>

<StorefrontErrorRecovery
	status={page.status}
	message={page.error?.message ?? 'This category could not be loaded.'}
	title="Category unavailable"
/>