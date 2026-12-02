<script lang="ts">
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
	import OtpCodeInput from '#lib/components/auth/OtpCodeInput.svelte';
	import { friendlyRateLimitMessage } from '#lib/auth/ux-messages.ts';

	const rateLimitMessage = $derived(
		page.url.searchParams.get('rate') === '1' ? friendlyRateLimitMessage() : null
	);

	let email = $state('');
	let otp = $state('');
	let password = $state('');
	let step = $state<'request' | 'reset'>('request');
	let busy = $state(false);
	let message = $state<string | null>(null);

	async function requestReset() {
		busy = true;
		message = null;
		const { error } = await authClient.emailOtp.requestPasswordReset({ email: email.trim() });
		if (error) message = error.message ?? 'Could not send reset code';
		else {
			step = 'reset';
			message = 'If an account exists, a reset code was sent.';
		}
		busy = false;
	}

	async function resetPassword() {
		busy = true;
		message = null;
		const { error } = await authClient.emailOtp.resetPassword({
			email: email.trim(),
			otp: otp.trim(),
			password
		});
		if (error) message = error.message ?? 'Could not reset password';
		else window.location.href = '/login';
		busy = false;
	}
</script>

<AuthFlowShell
	route="/forgot-password"
	title="Reset password"
	lead="Cardinal is passwordless by default. Set or reset an optional password (10+ characters) via email OTP."
	{rateLimitMessage}
>
	<p class="text-xs text-ink-muted">
		Only need to sign in? <a class="text-brand" href="/login">Use email or social sign-in</a> instead.
	</p>
	{#if message}<p class="mt-3 text-sm text-ink">{message}</p>{/if}
	<div class="mt-4 space-y-3">
		<label class="block text-xs text-ink-muted">
			Email
			<input class="c-input mt-1" type="email" bind:value={email} required autocomplete="email" />
		</label>
		{#if step === 'reset'}
			<OtpCodeInput bind:value={otp} label="Code from email" onResend={requestReset} disabled={busy} />
			<label class="block text-xs text-ink-muted">
				New password
				<input class="c-input mt-1" type="password" bind:value={password} autocomplete="new-password" minlength="10" />
			</label>
			<button type="button" class="c-btn-primary w-full" disabled={busy} onclick={resetPassword}>
				Set new password
			</button>
		{:else}
			<button type="button" class="c-btn-primary w-full" disabled={busy || !email.trim()} onclick={requestReset}>
				Send reset code
			</button>
		{/if}
	</div>
</AuthFlowShell>