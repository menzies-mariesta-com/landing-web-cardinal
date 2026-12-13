<script lang="ts">
	import SellerDashboard from '#lib/components/seller/SellerDashboard.svelte';
	import type { ActionData, PageProps } from './$types';

	let { data, form }: PageProps & { form?: ActionData } = $props();

	$effect(() => {
		if (form?.exportCsv && form.filename) {
			const blob = new Blob([form.exportCsv], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = form.filename;
			a.click();
			URL.revokeObjectURL(url);
		}
	});
</script>

<SellerDashboard
	stats={data.stats}
	payouts={data.payouts}
	permissions={data.permissions}
	shopQuery={data.shopQuery}
/>