<script lang="ts">
	let {
		href,
		label = 'Print preview'
	}: {
		href: string;
		label?: string;
	} = $props();
</script>

<a class="c-btn-secondary c-btn-sm no-underline" {href} data-adm-feature="print-preview" target="_blank" rel="noopener">
	{label}
</a>