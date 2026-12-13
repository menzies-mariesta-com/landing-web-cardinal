<script lang="ts">
	import SellerProductsWorkspace from '#lib/components/seller/SellerProductsWorkspace.svelte';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);

	$effect(() => {
		if (form && 'exportCsv' in form && form.exportCsv && form.filename) {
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

<SellerProductsWorkspace
	stats={data.stats}
	payouts={data.payouts}
	permissions={data.permissions}
	shopQuery={data.shopQuery}
	products={data.products}
	variants={data.variants}
	categories={data.categories}
	actionResult={form}
/>