<script lang="ts">
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
	import OtpCodeInput from '#lib/components/auth/OtpCodeInput.svelte';
	import { friendlyRateLimitMessage } from '#lib/auth/ux-messages.ts';

	const emailFromQuery = $derived(page.url.searchParams.get('email') ?? '');
	const rateLimitMessage = $derived(
		page.url.searchParams.get('rate') === '1' ? friendlyRateLimitMessage() : null
	);

	let email = $state('');
	let otp = $state('');
	let sent = $state(false);
	let busy = $state(false);
	let message = $state<string | null>(null);

	$effect(() => {
		if (emailFromQuery) email = emailFromQuery;
	});

	async function sendCode() {
		busy = true;
		message = null;
		const { error } = await authClient.emailOtp.sendVerificationOtp({
			email: email.trim(),
			type: 'email-verification'
		});
		if (error) message = error.message ?? 'Could not send code';
		else {
			sent = true;
			message = 'Verification code sent. Check your email (dev: server log).';
		}
		busy = false;
	}

	async function verify() {
		busy = true;
		message = null;
		const { error } = await authClient.emailOtp.verifyEmail({
			email: email.trim(),
			otp: otp.trim()
		});
		if (error) message = error.message ?? 'Invalid code';
		else window.location.href = '/account';
		busy = false;
	}
</script>

<AuthFlowShell
	route="/verify-email"
	title="Verify your email"
	lead="Confirm you control this address before sensitive account changes."
	{rateLimitMessage}
>
	{#if message}<p class="text-sm text-ink">{message}</p>{/if}
	<div class="mt-4 space-y-3">
		<label class="block text-xs text-ink-muted">
			Email
			<input class="c-input mt-1" type="email" bind:value={email} required autocomplete="email" />
		</label>
		{#if sent}
			<OtpCodeInput bind:value={otp} onResend={sendCode} disabled={busy} />
			<button type="button" class="c-btn-primary w-full" disabled={busy || !otp.trim()} onclick={verify}>
				Verify email
			</button>
		{:else}
			<button type="button" class="c-btn-primary w-full" disabled={busy || !email.trim()} onclick={sendCode}>
				Send verification code
			</button>
		{/if}
	</div>
</AuthFlowShell>