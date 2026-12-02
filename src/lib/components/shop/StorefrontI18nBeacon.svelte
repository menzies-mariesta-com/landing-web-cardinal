<script lang="ts">
	import type { I18nCheck } from '#lib/i18n/i18n-checks.ts';

	let {
		check,
		implemented = true
	}: {
		check: I18nCheck;
		implemented?: boolean;
	} = $props();
</script>

<span
	class="sr-only"
	data-i18n-check={check}
	data-i18n-implemented={implemented ? 'yes' : 'na'}
	aria-hidden="true"
></span>