<script lang="ts">
	import { uploadViaPresign, type PresignScope } from '#lib/upload/client.ts';
	import { toasts } from '#lib/ui/toast.svelte.ts';

	let {
		label,
		accept = 'image/jpeg,image/png,image/webp,image/gif',
		scope,
		productId,
		categoryId,
		onuploaded
	}: {
		label: string;
		accept?: string;
		scope: PresignScope;
		productId?: number;
		categoryId?: number;
		onuploaded: (detail: { items: { key: string; contentType: string }[] }) => void | Promise<void>;
	} = $props();

	let busy = $state(false);
	let error = $state<string | null>(null);
	let progress = $state('');

	async function onChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const files = [...(input.files ?? [])];
		input.value = '';
		if (files.length === 0) return;
		busy = true;
		error = null;
		const items: { key: string; contentType: string }[] = [];
		try {
			for (let i = 0; i < files.length; i++) {
				progress = `${i + 1} / ${files.length}`;
				const result = await uploadViaPresign(files[i], { scope, productId, categoryId });
				items.push(result);
			}
			await onuploaded({ items });
			toasts.push({
				variant: 'success',
				title: 'Bulk upload finished',
				message: `${items.length} file(s) ready to attach.`
			});
		} catch (err) {
			error = err instanceof Error ? err.message : 'Upload failed';
		} finally {
			busy = false;
			progress = '';
		}
	}
</script>

<label class="block text-xs font-medium text-ink-muted">
	{label}
	<input
		class="c-input mt-1 file:mr-2 file:rounded-sm file:border-0 file:bg-brand file:px-2 file:py-1 file:text-xs file:text-white"
		type="file"
		{accept}
		multiple
		disabled={busy}
		onchange={onChange}
	/>
</label>
<div class="mt-1" data-adm-feature="image-upload-progress">
	{#if busy}
		<p class="text-xs text-ink-muted">Uploading… {progress}</p>
		<div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted" role="progressbar">
			<div class="h-full w-2/3 animate-pulse rounded-full bg-brand"></div>
		</div>
	{/if}
</div>
{#if error}<p class="mt-1 text-xs text-red-700">{error}</p>{/if}