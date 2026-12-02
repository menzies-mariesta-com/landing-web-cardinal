<script lang="ts">
	import { page } from '$app/state';
	import StorefrontErrorRecovery from '#lib/components/shop/StorefrontErrorRecovery.svelte';
</script>

<StorefrontErrorRecovery
	status={page.status}
	message={page.error?.message ?? 'Search is temporarily unavailable.'}
	title="Could not load search"
/>