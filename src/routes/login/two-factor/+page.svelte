<script lang="ts">
	import { page } from '$app/state';
	import { authClient } from '#lib/auth-client.ts';
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
	import OtpCodeInput from '#lib/components/auth/OtpCodeInput.svelte';
	import { goto } from '$app/navigation';
	import { friendlyRateLimitMessage } from '#lib/auth/ux-messages.ts';

	const redirect = $derived(page.url.searchParams.get('redirect') ?? '/');
	const rateLimitMessage = $derived(
		page.url.searchParams.get('rate') === '1' ? friendlyRateLimitMessage() : null
	);

	let code = $state('');
	let busy = $state(false);
	let message = $state<string | null>(null);

	async function verifyTotp() {
		busy = true;
		message = null;
		const { error } = await authClient.twoFactor.verifyTotp({ code: code.trim() });
		if (error) {
			message = error.message ?? 'Invalid code';
			busy = false;
			return;
		}
		await goto(redirect);
	}

	async function verifyOtp() {
		busy = true;
		message = null;
		const { error } = await authClient.twoFactor.verifyOtp({ code: code.trim() });
		if (error) {
			message = error.message ?? 'Invalid code';
			busy = false;
			return;
		}
		await goto(redirect);
	}

	async function resendOtp() {
		const { error } = await authClient.twoFactor.sendOtp({});
		if (error) message = error.message ?? 'Could not resend code';
		else message = 'A new code was sent to your email.';
	}
</script>

<AuthFlowShell
	route="/login/two-factor"
	title="Two-factor verification"
	lead="Enter the code from your authenticator app or email."
	{rateLimitMessage}
>
	{#if message}
		<p class="text-sm text-red-600">{message}</p>
	{/if}

	<OtpCodeInput bind:value={code} label="Verification code" onResend={resendOtp} disabled={busy} />

	<button type="button" class="c-btn-primary mt-4 w-full" disabled={busy || !code.trim()} onclick={verifyTotp}>
		Verify authenticator
	</button>
	<button type="button" class="c-btn-secondary mt-2 w-full" disabled={busy || !code.trim()} onclick={verifyOtp}>
		Verify email OTP
	</button>
</AuthFlowShell>