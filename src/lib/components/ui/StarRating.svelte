<script lang="ts">
	import { Star } from '@lucide/svelte';

	let { value, max = 5, size = 'sm' }: { value: number; max?: number; size?: 'sm' | 'md' } = $props();
	const iconSize = $derived(size === 'md' ? 18 : 14);
	const filledCount = $derived(Math.round(value));
</script>

<div class="inline-flex gap-px" aria-label="{value} of {max} stars" role="img">
	{#each Array(max) as _, i (i)}
		<Star
			size={iconSize}
			class={i < filledCount ? 'fill-amber-500 text-amber-500' : 'text-gray-300'}
			aria-hidden="true"
		/>
	{/each}
</div>