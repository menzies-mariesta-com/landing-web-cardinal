<script lang="ts">
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
	import OtpCodeInput from '#lib/components/auth/OtpCodeInput.svelte';
	import SocialProviderIcon from '#lib/components/auth/SocialProviderIcon.svelte';
	import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
	import { friendlyRateLimitMessage } from '#lib/auth/ux-messages.ts';
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const redirect = $derived(page.url.searchParams.get('redirect') ?? '/');
	const rateLimitMessage = $derived(
		page.url.searchParams.get('rate') === '1' ? friendlyRateLimitMessage() : null
	);

	let email = $state('');
	let otp = $state('');
	let otpSent = $state(false);
	let busy = $state(false);
	let message = $state<string | null>(null);

	async function signInWith(provider: StoreSocialProvider) {
		busy = true;
		message = null;
		const { error } = await authClient.signIn.social({
			provider,
			callbackURL: redirect
		});
		if (error) message = error.message ?? 'Sign-in failed';
		busy = false;
	}

	async function sendEmailOtp() {
		busy = true;
		message = null;
		const { error } = await authClient.emailOtp.sendVerificationOtp({
			email: email.trim(),
			type: 'sign-in'
		});
		if (error) {
			message = error.message ?? 'Could not send code';
			busy = false;
			return;
		}
		otpSent = true;
		message = 'Check your email for a sign-in code. In development, see the server log.';
		busy = false;
	}

	async function verifyEmailOtp() {
		busy = true;
		message = null;
		const { error } = await authClient.signIn.emailOtp({
			email: email.trim(),
			otp: otp.trim()
		});
		if (error) {
			message = error.message ?? 'Invalid code';
			busy = false;
			return;
		}
		window.location.href = redirect;
	}
</script>

<AuthFlowShell route="/login" title="Sign in to Cardinal" lead="Use a connected account or a one-time email code." {rateLimitMessage}>
	{#if message}
		<p class="mb-3 text-sm text-red-600">{message}</p>
	{/if}

	{#if data.socialProviders.length}
		<div class="flex flex-wrap justify-center gap-3" role="group" aria-label="Sign in with a connected account">
			{#each data.socialProviders as provider (provider)}
				<button
					type="button"
					class="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-surface shadow-sm transition hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none disabled:opacity-50"
					disabled={busy}
					aria-label="Sign in with {socialProviderLabels[provider]}"
					title="Sign in with {socialProviderLabels[provider]}"
					onclick={() => signInWith(provider)}
				>
					<SocialProviderIcon {provider} />
				</button>
			{/each}
		</div>
	{:else}
		<p class="rounded-sm border border-border bg-surface-muted px-3 py-2 text-xs text-ink-muted">
			No social providers are configured yet. Add OAuth client IDs in your environment, or use email OTP below.
		</p>
	{/if}

	<hr class="my-6 border-border" />

	<h2 class="text-sm font-bold text-ink">Email one-time code</h2>
	<p class="mt-1 text-xs text-ink-muted">Passwordless sign-in via OTP (no account password).</p>

	<div class="mt-3 space-y-3">
		<label class="block text-xs text-ink-muted">
			Email
			<input class="c-input mt-1" type="email" bind:value={email} required autocomplete="email" />
		</label>

		{#if otpSent}
			<OtpCodeInput bind:value={otp} onResend={sendEmailOtp} disabled={busy} />
		{/if}

		{#if !otpSent}
			<button type="button" class="c-btn-primary w-full" disabled={busy || !email.trim()} onclick={sendEmailOtp}>
				Send code
			</button>
		{:else}
			<button type="button" class="c-btn-primary w-full" disabled={busy || !otp.trim()} onclick={verifyEmailOtp}>
				Verify and sign in
			</button>
			<button
				type="button"
				class="c-btn-ghost w-full text-sm"
				disabled={busy}
				onclick={() => {
					otpSent = false;
					otp = '';
				}}
			>
				Use a different email
			</button>
		{/if}
	</div>

	<p class="mt-4 text-center text-xs text-ink-muted">
		<a class="text-brand" href="/forgot-password">Forgot password / set optional password</a>
	</p>
</AuthFlowShell>