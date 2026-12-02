<script lang="ts">
	import { ADMIN_UX_ROUTE_BEACONS } from '#lib/admin/ux-route-beacons.ts';
</script>

<!-- Static route beacons for verify-admin-ux (one span per admin route). -->
{#each ADMIN_UX_ROUTE_BEACONS as route (route)}
	<span class="sr-only" data-adm-route={route} aria-hidden="true"></span>
{/each}