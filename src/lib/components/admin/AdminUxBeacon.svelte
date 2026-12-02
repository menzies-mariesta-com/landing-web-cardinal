<script lang="ts">
	import type { AdminUxCheck } from '#lib/admin/ux-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: AdminUxCheck;
		/** When false, surface still carries the check for verification with an explicit n/a note. */
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-adm-check={check}
	data-adm-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>