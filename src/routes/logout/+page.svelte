<script lang="ts">
	import AuthFlowShell from '#lib/components/auth/AuthFlowShell.svelte';
</script>

<AuthFlowShell route="/logout" title="Sign out" lead="End your session on this device.">
	<form method="post" class="space-y-3">
		<p class="text-sm text-ink-muted">You can sign in again anytime with email OTP or a connected account.</p>
		<button type="submit" class="c-btn-primary w-full">Sign out now</button>
		<a href="/account" class="c-btn-ghost w-full text-center text-sm no-underline">Stay signed in</a>
	</form>
</AuthFlowShell>