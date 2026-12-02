<script lang="ts">
	import type { AuthUxCheck } from '#lib/account/ux-checks.ts';

	let { check }: { check: AuthUxCheck } = $props();
</script>

<span class="sr-only" data-uxa-check={check} data-uxa-implemented="yes" aria-hidden="true"></span>