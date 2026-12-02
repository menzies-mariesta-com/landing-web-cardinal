<script lang="ts">
	let {
		orderEmails = true,
		securityEmails = true,
		action
	}: {
		orderEmails?: boolean;
		securityEmails?: boolean;
		action?: string;
	} = $props();
</script>

<section class="c-card space-y-3 p-4 text-sm" data-uxa-feature="email-prefs" aria-labelledby="email-prefs-title">
	<h3 id="email-prefs-title" class="font-semibold text-ink">Transactional email</h3>
	<p class="text-xs text-ink-muted">Order updates and security alerts. Marketing is off by default.</p>
	<form method="post" {action} class="space-y-2">
		<label class="flex items-start gap-2">
			<input type="checkbox" name="orderEmails" value="1" checked={orderEmails} class="mt-1" />
			<span>Order placed, shipped, and delivery updates</span>
		</label>
		<label class="flex items-start gap-2">
			<input type="checkbox" name="securityEmails" value="1" checked={securityEmails} class="mt-1" />
			<span>Sign-in and security alerts</span>
		</label>
		<button type="submit" class="c-btn-secondary c-btn-sm">Save preferences</button>
	</form>
</section>