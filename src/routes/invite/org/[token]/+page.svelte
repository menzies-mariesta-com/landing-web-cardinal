<script lang="ts">
	import SocialProviderIcon from '#lib/components/auth/SocialProviderIcon.svelte';
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import type { PageProps } from './$types';
	import { authClient } from '#lib/auth-client.ts';

	let { data, form }: PageProps = $props();
	const redirect = $derived(`/invite/org/${data.token}`);

	async function signInWith(provider: StoreSocialProvider) {
		await authClient.signIn.social({ provider, callbackURL: redirect });
	}
</script>

<div class="c-container flex min-h-[50vh] max-w-lg flex-col justify-center py-12">
	<div class="c-card p-6">
		<h1 class="text-xl font-bold text-ink">Join {data.organization?.displayName ?? 'seller shop'}</h1>
		<p class="mt-2 text-sm text-ink-muted">
			Invitation for <strong class="text-ink">{data.invite.email}</strong>. Sign in with this exact email, then accept.
		</p>
		{#if form?.message}
			<p class="mt-3 text-sm text-red-600">{form.message}</p>
		{/if}
		{#if data.user}
			<p class="mt-4 text-sm text-ink">Signed in as {data.user.email}</p>
			{#if data.user.email.toLowerCase() === data.invite.email.toLowerCase()}
				<form method="post" action="?/accept" class="mt-4">
					<button class="c-btn-primary" type="submit">Accept invite</button>
				</form>
			{:else}
				<p class="mt-2 text-sm text-amber-800">Switch accounts to match the invited email.</p>
			{/if}
		{:else}
			<div class="mt-6 grid gap-2">
				{#each data.providers as p (p.id)}
					<button
						type="button"
						class="c-btn-secondary flex items-center justify-center gap-2"
						onclick={() => signInWith(p.id as StoreSocialProvider)}
					>
						<SocialProviderIcon provider={p.id as StoreSocialProvider} />
						Continue with {p.label}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>