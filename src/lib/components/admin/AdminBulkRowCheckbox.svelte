<script lang="ts">
	let {
		id,
		checked,
		onchange
	}: {
		id: string | number;
		checked: boolean;
		onchange: (id: string, checked: boolean) => void;
	} = $props();

	const key = $derived(String(id));
</script>

<input
	type="checkbox"
	class="size-4 rounded border-border"
	aria-label={`Select row ${key}`}
	{checked}
	onchange={(e) => onchange(key, e.currentTarget.checked)}
/>