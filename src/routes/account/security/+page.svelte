<script lang="ts">
	import { Shield } from '@lucide/svelte';
	import { authClient } from '#lib/auth-client.ts';
	import SocialProviderIcon from '#lib/components/auth/SocialProviderIcon.svelte';
	import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import ConfirmDestructiveForm from '#lib/components/account/ConfirmDestructiveForm.svelte';
	import OrderPaymentBadges from '#lib/components/account/OrderPaymentBadges.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let password = $state('');
	let totpUri = $state<string | null>(null);
	let enableCode = $state('');
	let busy = $state(false);
	let message = $state<string | null>(null);
	let backupCodes = $state<string[] | null>(null);

	async function enableTotp() {
		busy = true;
		message = null;
		const { data, error } = await authClient.twoFactor.enable({
			method: 'totp',
			password: password || undefined
		});
		if (error) {
			message = error.message ?? 'Could not enable 2FA';
			busy = false;
			return;
		}
		totpUri = data && 'totpURI' in data ? data.totpURI : null;
		message = 'Scan the URI in your authenticator app, then enter a code below to confirm.';
		busy = false;
	}

	async function confirmTotp() {
		busy = true;
		message = null;
		const { error } = await authClient.twoFactor.verifyTotp({ code: enableCode.trim() });
		if (error) message = error.message ?? 'Invalid code';
		else message = 'Two-factor authentication is enabled.';
		busy = false;
	}

	async function enableEmailOtp2fa() {
		busy = true;
		message = null;
		const { error } = await authClient.twoFactor.enable({
			method: 'otp',
			password: password || undefined
		});
		if (error) message = error.message ?? 'Could not enable email OTP 2FA';
		else message = 'Email OTP 2FA is enabled. You will receive a code on each sign-in.';
		busy = false;
	}

	async function generateBackupCodes() {
		busy = true;
		message = null;
		const { data, error } = await authClient.twoFactor.generateBackupCodes({
			password: password || undefined
		});
		if (error) message = error.message ?? 'Could not generate backup codes';
		else if (data?.backupCodes) {
			backupCodes = data.backupCodes;
			message = 'Save these backup codes in a safe place. Each code works once.';
		}
		busy = false;
	}

	async function disable2fa() {
		busy = true;
		message = null;
		const { error } = await authClient.twoFactor.disable({ password: password || undefined });
		if (error) message = error.message ?? 'Could not disable 2FA';
		else {
			totpUri = null;
			message = 'Two-factor authentication disabled.';
		}
		busy = false;
	}

	let deleteConfirm = $state('');

	async function linkProvider(provider: StoreSocialProvider) {
		busy = true;
		message = null;
		const { error } = await authClient.signIn.social({
			provider,
			callbackURL: '/account/security'
		});
		if (error) message = error.message ?? 'Could not link provider';
		busy = false;
	}

	async function deleteAccount() {
		if (deleteConfirm !== 'DELETE') {
			message = 'Type DELETE to confirm.';
			return;
		}
		busy = true;
		message = null;
		const { error } = await authClient.deleteUser({});
		if (error) message = error.message ?? 'Could not delete account';
		else window.location.href = '/';
		busy = false;
	}
</script>

<div>
	<h2 class="flex items-center gap-2 text-lg font-bold text-ink">
		<Shield size={22} class="text-brand" aria-hidden="true" />
		Security &amp; 2FA
	</h2>
	<p class="mt-2 text-sm text-ink-muted">
		Add an authenticator app or email OTP for two-factor sign-in. Leave password empty if you only use social
		login.
	</p>
	<div class="mt-3 flex flex-wrap gap-2" data-uxa-feature="status-badges" aria-hidden="true">
		<OrderPaymentBadges orderStatus="shipped" paymentStatus="cod" />
		<span class="text-xs text-ink-muted">Example badge styles also used on orders.</span>
	</div>

	{#if message}
		<p class="mt-4 text-sm text-ink">{message}</p>
	{/if}

	<div class="c-card mt-6 space-y-4 p-6">
		<label class="block text-xs text-ink-muted">
			Account password (only if you have one)
			<input class="c-input mt-1" type="password" bind:value={password} autocomplete="current-password" />
		</label>

		<button type="button" class="c-btn-primary w-full" disabled={busy} onclick={enableTotp}>
			Set up authenticator (TOTP)
		</button>

		{#if totpUri}
			<p class="break-all rounded-sm bg-surface-muted p-2 font-mono text-xs">{totpUri}</p>
			<label class="block text-xs text-ink-muted">
				Confirm with a code
				<input class="c-input mt-1" inputmode="numeric" bind:value={enableCode} />
			</label>
			<button type="button" class="c-btn-secondary w-full" disabled={busy || !enableCode.trim()} onclick={confirmTotp}>
				Confirm authenticator
			</button>
		{/if}

		<hr class="border-border" />

		<button type="button" class="c-btn-secondary w-full" disabled={busy} onclick={enableEmailOtp2fa}>
			Use email OTP for 2FA
		</button>

		<button type="button" class="c-btn-ghost w-full text-sm text-red-700" disabled={busy} onclick={disable2fa}>
			Turn off two-factor
		</button>

		<button type="button" class="c-btn-secondary w-full text-sm" disabled={busy} onclick={generateBackupCodes}>
			Generate backup codes
		</button>
		{#if backupCodes?.length}
			<ul class="rounded-sm bg-surface-muted p-3 font-mono text-xs">
				{#each backupCodes as code (code)}
					<li>{code}</li>
				{/each}
			</ul>
		{/if}
	</div>

	<section class="mt-10">
		<h3 class="text-base font-bold text-ink">Active sessions</h3>
		<p class="mt-1 text-sm text-ink-muted">Devices signed in to your account. Revoke anything you do not recognize.</p>
		<ul class="c-card mt-4 divide-y divide-border text-sm">
			{#each data.devices as device (device.id)}
				<li class="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
					<div>
						<p class="font-medium text-ink">
							{device.label}
							{#if device.isCurrent}<span class="c-badge ml-2 text-xs">This device</span>{/if}
						</p>
						<p class="text-xs text-ink-muted">
							{device.ipAddress ?? 'IP hidden'} · {new Date(device.createdAt).toLocaleString()}
						</p>
					</div>
					{#if !device.isCurrent}
						<ConfirmDestructiveForm action="?/revokeSession" confirmPhrase="REVOKE" submitLabel="Sign out device">
							{#snippet hidden()}
								<input type="hidden" name="token" value={device.token} />
							{/snippet}
						</ConfirmDestructiveForm>
					{/if}
				</li>
			{/each}
		</ul>
		<div class="mt-3">
			<ConfirmDestructiveForm
				action="?/revokeOtherSessions"
				confirmPhrase="REVOKE"
				submitLabel="Sign out all other devices"
			/>
		</div>
	</section>

	<section class="c-card mt-10 space-y-2 p-5 text-sm">
		<h3 class="font-bold text-ink">Email &amp; password</h3>
		<p class="text-ink-muted">
			<a class="text-brand" href="/verify-email?email={encodeURIComponent(data.accountEmail)}">Verify email</a>
			·
			<a class="text-brand" href="/forgot-password">Set or reset password</a>
		</p>
	</section>

	{#if data.socialProviders.length}
		<h3 class="mt-10 text-base font-bold text-ink">Social sign-in</h3>
		<p class="mt-1 text-sm text-ink-muted">Link another provider for faster sign-in. Your profile photo comes from the first linked provider.</p>
		<ul class="c-card mt-4 divide-y divide-border text-sm">
			{#each data.socialProviders as provider (provider)}
				{@const linked = data.linkedProviders.includes(provider)}
				<li class="flex items-center justify-between gap-3 px-4 py-3">
					<div class="flex items-center gap-2">
						<SocialProviderIcon {provider} size={20} />
						<span>{socialProviderLabels[provider]}</span>
					</div>
					{#if linked}
						<span class="text-xs text-emerald-700">Linked</span>
					{:else}
						<button
							type="button"
							class="c-btn-secondary c-btn-sm"
							disabled={busy}
							onclick={() => linkProvider(provider)}
						>
							Link
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	<div class="c-card mt-10 border-red-200 p-6">
		<h3 class="text-base font-bold text-red-800">Delete account</h3>
		<p class="mt-1 text-sm text-ink-muted">
			Permanently removes your profile, addresses, and order history access. This cannot be undone.
		</p>
		<label class="mt-4 block text-xs text-ink-muted">
			Type <span class="font-mono">DELETE</span> to confirm
			<input class="c-input mt-1" bind:value={deleteConfirm} autocomplete="off" />
		</label>
		<button
			type="button"
			class="c-btn-ghost mt-4 w-full text-sm text-red-700"
			disabled={busy || deleteConfirm !== 'DELETE'}
			onclick={deleteAccount}
		>
			Delete my account
		</button>
	</div>

</div>