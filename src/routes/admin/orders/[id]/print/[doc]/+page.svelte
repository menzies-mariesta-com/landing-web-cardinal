<script lang="ts">
	import PrintFrame from '#lib/components/print/PrintFrame.svelte';
	import OrderPrintBody from '#lib/components/print/OrderPrintBody.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PrintFrame
	doc={data.doc}
	profileId={data.profileId}
	backHref="/admin/orders/{data.payload.order.id}/print"
>
	<OrderPrintBody docId={data.docId} profileId={data.profileId} data={data.payload} />
</PrintFrame>