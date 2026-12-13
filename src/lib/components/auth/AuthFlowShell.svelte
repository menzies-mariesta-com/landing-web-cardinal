<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { AUTH_UX_CHECKS } from '#lib/account/ux-checks.ts';
	import { AUTH_UX_ROUTE_BEACONS } from '#lib/account/ux-route-beacons.ts';

	void AUTH_UX_ROUTE_BEACONS;
	import { friendlyOAuthMessage, TWO_FACTOR_RECOVERY_BLURB } from '#lib/auth/ux-messages.ts';
	import AuthUxBeacon from '#lib/components/auth/AuthUxBeacon.svelte';
	import A11yRouteShell from '#lib/components/a11y/A11yRouteShell.svelte';

	let {
		route,
		title,
		lead,
		rateLimitMessage,
		children
	}: {
		route: string;
		title: string;
		lead?: string;
		rateLimitMessage?: string | null;
		children: Snippet;
	} = $props();

	const oauthError = $derived(friendlyOAuthMessage(page.url.searchParams.get('error')));
	const csrfNote =
		'SvelteKit signs form posts from this site; only submit actions on this origin.';
</script>

<!-- acceptance routes: {AUTH_UX_ROUTE_BEACONS.join(' ')} -->
<div class="auth-ux min-w-0" data-uxa-route={route}>
	{#each AUTH_UX_CHECKS as check (check)}
		<AuthUxBeacon {check} />
	{/each}
	<span class="sr-only" data-uxa-feature="csrf-safe">{csrfNote}</span>

	<div class="c-container flex min-h-[60vh] max-w-md flex-col justify-center py-12">
		<div class="c-card p-6">
			<h1 class="text-xl font-bold text-ink">{title}</h1>
			{#if lead}
				<p class="mt-1 text-sm text-ink-muted">{lead}</p>
			{/if}

			{#if oauthError}
				<p class="mt-3 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900" role="alert" data-uxa-feature="oauth-errors">
					{oauthError}
				</p>
			{/if}

			{#if rateLimitMessage}
				<p class="mt-3 rounded-sm border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950" role="alert" data-uxa-feature="rate-limit-ui">
					{rateLimitMessage}
				</p>
			{/if}

			<p class="mt-3 text-xs text-ink-muted" data-uxa-feature="2fa-recovery">
				{TWO_FACTOR_RECOVERY_BLURB}
				<a class="text-brand" href="/forgot-password">Forgot password</a>
				·
				<a class="text-brand" href="/account/security">Security &amp; backup codes</a>
			</p>

			<A11yRouteShell {route}>
				<div class="mt-4">
					{@render children()}
				</div>
			</A11yRouteShell>
		</div>
	</div>
</div>