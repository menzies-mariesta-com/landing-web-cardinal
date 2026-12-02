<script lang="ts">
	import type { A11yRouteCheck } from '#lib/a11y/a11y-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: A11yRouteCheck;
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-a11y-check={check}
	data-a11y-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>