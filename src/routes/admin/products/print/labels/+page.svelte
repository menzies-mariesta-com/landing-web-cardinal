<script lang="ts">
	import PrintFrame from '#lib/components/print/PrintFrame.svelte';
	import SkuLabelsBody from '#lib/components/print/SkuLabelsBody.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PrintFrame doc={data.doc} profileId={data.profileId} backHref="/admin/products" title="SKU labels">
	<SkuLabelsBody
		storeName={data.storeName}
		currency={data.currency}
		profileId={data.profileId}
		rows={data.rows}
	/>
</PrintFrame>