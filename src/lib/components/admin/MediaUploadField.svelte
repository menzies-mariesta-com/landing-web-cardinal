<script lang="ts">
	import { uploadViaPresign, type PresignScope } from '#lib/upload/client.ts';
	import { toasts } from '#lib/ui/toast.svelte.ts';

	let {
		label,
		accept = 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime',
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
		onuploaded: (detail: { key: string; contentType: string }) => void | Promise<void>;
	} = $props();

	let busy = $state(false);
	let error = $state<string | null>(null);

	async function onChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		busy = true;
		error = null;
		try {
			const result = await uploadViaPresign(file, { scope, productId, categoryId });
			await onuploaded(result);
			toasts.push({ variant: 'success', title: 'Upload finished', message: 'Saved — check the preview below.' });
		} catch (err) {
			error = err instanceof Error ? err.message : 'Upload failed';
		} finally {
			busy = false;
		}
	}
</script>

<label class="block text-xs font-medium text-ink-muted">
	{label}
	<input
		class="c-input mt-1 file:mr-2 file:rounded-sm file:border-0 file:bg-brand file:px-2 file:py-1 file:text-xs file:text-white"
		type="file"
		{accept}
		disabled={busy}
		onchange={onChange}
	/>
</label>
<div class="mt-1" data-adm-feature="image-upload-progress">
	{#if busy}
		<p class="text-xs text-ink-muted">Uploading…</p>
		<div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuetext="Uploading">
			<div class="h-full w-2/3 animate-pulse rounded-full bg-brand motion-safe:animate-[adm-upload_1.2s_ease-in-out_infinite]"></div>
		</div>
	{/if}
</div>
{#if error}<p class="mt-1 text-xs text-red-700">{error}</p>{/if}