<script lang="ts">
	const PLACEHOLDER = '/placeholder-product.webp';

	let {
		src,
		alt,
		class: className = '',
		width,
		height,
		loading = 'lazy'
	}: {
		src?: string | null;
		alt: string;
		class?: string;
		width?: number;
		height?: number;
		loading?: 'lazy' | 'eager';
	} = $props();

	let failed = $state(false);
	const resolved = $derived(!src || failed ? PLACEHOLDER : src);

	function onError() {
		failed = true;
	}
</script>

<img
	src={resolved}
	{alt}
	class={className}
	{width}
	{height}
	{loading}
	data-prf-feature={loading === 'lazy' ? 'lazy-below' : undefined}
	onerror={onError}
/>