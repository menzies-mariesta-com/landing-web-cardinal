<script lang="ts">
	import { code39Svg } from '#lib/print/code39.ts';

	interface Props {
		value: string;
		showText?: boolean;
		height?: number;
	}

	let { value, showText = true, height = 36 }: Props = $props();

	const svg = $derived.by(() => {
		try {
			return code39Svg(value, { height });
		} catch {
			return '';
		}
	});
</script>

{#if svg}
	<div class="barcode-block">
		{@html svg}
		{#if showText}
			<p class="barcode-text">{value}</p>
		{/if}
	</div>
{/if}

<style>
	.barcode-block {
		max-width: 100%;
	}
	.barcode-text {
		margin: 0.15rem 0 0;
		font-family: ui-monospace, monospace;
		font-size: 0.65rem;
		text-align: center;
		letter-spacing: 0.05em;
	}
</style>