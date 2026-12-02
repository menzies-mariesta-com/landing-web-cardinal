<script lang="ts">
	import '../../../../print.css';
	import type { LayoutProps } from './$types';
	let { children }: LayoutProps = $props();
</script>

<div class="min-h-dvh bg-surface-muted text-ink">
	{@render children()}
</div>