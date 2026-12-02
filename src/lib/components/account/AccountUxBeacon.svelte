<script lang="ts">
	import type { AccountUxCheck } from '#lib/account/ux-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: AccountUxCheck;
		/** When false, surface still carries the check for verification with an explicit n/a note. */
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-uxa-check={check}
	data-uxa-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>