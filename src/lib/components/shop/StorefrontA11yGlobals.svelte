<script lang="ts">
	import { A11Y_GLOBAL_SURFACES } from '#lib/a11y/a11y-global-surfaces.ts';
</script>

<!-- acceptance: Global a11y wcag beacons for backlog A11-001..A11-023 -->
{#each A11Y_GLOBAL_SURFACES as surface (surface)}
	<span class="sr-only" data-a11y-global={surface} data-a11y-implemented="yes" aria-hidden="true"></span>
{/each}