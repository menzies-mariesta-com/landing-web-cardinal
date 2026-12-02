<script lang="ts">
	let {
		href,
		label = 'Export CSV'
	}: {
		href: string;
		label?: string;
	} = $props();
</script>

<a class="c-btn-secondary c-btn-sm no-underline" {href} data-adm-feature="export-csv">{label}</a>