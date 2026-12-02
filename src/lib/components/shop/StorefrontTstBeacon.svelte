<script lang="ts">
	import type { TstCheck } from '#lib/testing/tst-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: TstCheck;
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-tst-check={check}
	data-tst-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>