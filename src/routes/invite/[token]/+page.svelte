<script lang="ts">
	import SocialProviderIcon from '#lib/components/auth/SocialProviderIcon.svelte';
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import AccountUxShell from '#lib/components/account/AccountUxShell.svelte';
	import { accountUxImplementedForPath } from '#lib/account/ux-route-registry.ts';
	import type { PageProps } from './$types';
	import { authClient } from '#lib/auth-client.ts';

	let { data, form }: PageProps = $props();

	const redirect = $derived(`/invite/${data.token}`);

	async function signInWith(provider: StoreSocialProvider) {
		await authClient.signIn.social({ provider, callbackURL: redirect });
	}
</script>

<div class="c-container flex min-h-[50vh] max-w-lg flex-col justify-center py-12">
	<AccountUxShell
		route="/invite/[token]"
		a11yRoute="/invite/[token]"
		implemented={accountUxImplementedForPath(`/invite/${data.token}`)}
	>
	<div class="c-card p-6" data-uxa-feature="nav-clarity">
		<h1 class="text-xl font-bold text-ink">Join the Cardinal admin team</h1>
		<p class="mt-2 text-sm text-ink-muted">
			Invitation for <strong class="text-ink">{data.invite.email}</strong>. Sign in with this exact email, then accept.
		</p>
		{#if data.invite.message}
			<p class="mt-3 rounded-sm bg-surface-muted px-3 py-2 text-sm text-ink">{data.invite.message}</p>
		{/if}

		{#if form?.message}
			<p class="mt-3 text-sm text-red-600">{form.message}</p>
		{/if}

		{#if data.user}
			<p class="mt-4 text-sm text-ink">Signed in as {data.user.email}</p>
			{#if data.user.email.toLowerCase() === data.invite.email.toLowerCase()}
				<form method="post" action="?/accept" class="mt-4">
					<button class="c-btn-primary w-full" type="submit">Accept invite &amp; open admin</button>
				</form>
			{:else}
				<p class="mt-2 text-sm text-red-700">
					Wrong account. Sign out and sign in as {data.invite.email}.
				</p>
			{/if}
		{:else}
			<p class="mt-4 text-sm font-medium text-ink">Sign in with</p>
			<div class="mt-3 flex flex-wrap justify-center gap-3">
				{#each data.providers as p (p.id)}
					<button
						type="button"
						class="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface shadow-sm"
						aria-label="Sign in with {p.label}"
						onclick={() => signInWith(p.id as StoreSocialProvider)}
					>
						<SocialProviderIcon provider={p.id as StoreSocialProvider} />
					</button>
				{/each}
			</div>
			<p class="mt-4 text-center text-sm">
				<a class="text-brand" href="/login?redirect={encodeURIComponent(redirect)}">Email one-time code</a>
			</p>
		{/if}

		<p class="mt-6 text-xs text-ink-muted">
			Expires {new Date(data.invite.expiresAt).toLocaleString()}
		</p>
	</div>
	</AccountUxShell>
</div>