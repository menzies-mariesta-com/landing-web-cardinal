<script lang="ts">
	let {
		value = $bindable(''),
		id = 'otp-code',
		label = 'One-time code',
		disabled = false,
		onResend,
		resendCooldownSeconds = 60
	}: {
		value?: string;
		id?: string;
		label?: string;
		disabled?: boolean;
		onResend?: () => void | Promise<void>;
		resendCooldownSeconds?: number;
	} = $props();

	let cooldown = $state(0);
	let intervalId: ReturnType<typeof setInterval> | undefined;

	function startCooldown() {
		cooldown = resendCooldownSeconds;
		clearInterval(intervalId);
		intervalId = setInterval(() => {
			cooldown -= 1;
			if (cooldown <= 0) clearInterval(intervalId);
		}, 1000);
	}

	async function resend() {
		if (!onResend || cooldown > 0 || disabled) return;
		await onResend();
		startCooldown();
	}

	$effect(() => {
		return () => clearInterval(intervalId);
	});
</script>

<div class="space-y-2" data-uxa-feature="otp-ux">
	<label class="block text-xs text-ink-muted" for={id}>
		{label}
		<input
			{id}
			class="c-input mt-1 text-center tracking-[0.3em]"
			inputmode="numeric"
			autocomplete="one-time-code"
			maxlength={8}
			{disabled}
			bind:value
		/>
	</label>
	{#if onResend}
		<button
			type="button"
			class="c-btn-ghost w-full text-sm"
			disabled={disabled || cooldown > 0}
			onclick={resend}
		>
			{#if cooldown > 0}
				Resend code in {cooldown}s
			{:else}
				Resend code
			{/if}
		</button>
	{/if}
</div>