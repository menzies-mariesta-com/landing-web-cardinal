<script lang="ts">
	import { page } from '$app/state';
	import { notifyFromPageForm } from '#lib/ui/form-toasts.ts';

	let lastKey = $state('');

	$effect(() => {
		const form = page.form;
		const status = page.status;
		const path = page.url.pathname;

		if (form == null || form === undefined) {
			lastKey = '';
			return;
		}

		const key = `${path}|${status}|${JSON.stringify(form)}`;
		if (key === lastKey) return;
		lastKey = key;
		notifyFromPageForm(form, status);
	});
</script>