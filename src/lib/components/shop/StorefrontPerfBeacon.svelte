<script lang="ts">
	import type { PerfCheck } from '#lib/perf/perf-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: PerfCheck;
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-prf-check={check}
	data-prf-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>