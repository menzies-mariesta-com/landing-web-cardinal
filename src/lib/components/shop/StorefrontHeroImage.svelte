<script lang="ts">
	let {
		alt,
		class: className = '',
		priority = true
	}: {
		alt: string;
		class?: string;
		priority?: boolean;
	} = $props();
</script>

<!-- PRF img-enhanced: static hero via enhanced-img pipeline -->
<div data-prf-feature="img-enhanced" class="contents">
	<enhanced:img
		src="#lib/assets/cardinal-logo.jpeg"
		{alt}
		class={className}
		sizes="(max-width: 768px) 112px, 112px"
		fetchpriority={priority ? 'high' : 'auto'}
		loading={priority ? 'eager' : 'lazy'}
		data-lcp-candidate="true"
	/>
</div>