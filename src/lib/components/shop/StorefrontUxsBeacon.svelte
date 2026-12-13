<script lang="ts">
	import type { UxsRouteCheck } from '#lib/storefront/uxs-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: UxsRouteCheck;
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-uxs-check={check}
	data-uxs-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>