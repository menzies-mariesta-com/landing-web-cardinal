<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		message = 'This action affects money or payment state. Continue?',
		children
	}: {
		message?: string;
		children: Snippet;
	} = $props();

	function onsubmit(e: SubmitEvent) {
		if (!confirm(message)) e.preventDefault();
	}
</script>

<!-- money confirm wrapper -->
<div data-adm-feature="confirm-money">
	<form {onsubmit}>
		{@render children()}
	</form>
</div>