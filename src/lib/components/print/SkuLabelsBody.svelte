<script lang="ts">
	import BarcodeBlock from '#lib/components/print/BarcodeBlock.svelte';
	import { formatOrderMoney } from '#lib/print/money.ts';
	import type { PrintProfileId } from '#lib/print/registry.ts';

	export type SkuLabelRow = {
		sku: string;
		title: string;
		priceCents: number;
		qty: number;
	};

	interface Props {
		storeName: string;
		currency: string;
		profileId: PrintProfileId;
		rows: SkuLabelRow[];
	}

	let { storeName, currency, profileId, rows }: Props = $props();

	const expanded = $derived(
		rows.flatMap((row) => Array.from({ length: Math.max(1, row.qty) }, () => row))
	);
	const barcodeHeight = $derived(profileId === 'label-2x1' ? 22 : 36);
</script>

{#each expanded as row, i (row.sku + '-' + i)}
	<div class="label-sheet" data-profile={profileId}>
		<p class="store">{storeName}</p>
		<p class="title">{row.title}</p>
		<BarcodeBlock value={row.sku} height={barcodeHeight} showText={profileId !== 'label-2x1'} />
		{#if profileId !== 'label-2x1'}
			<p class="price">{formatOrderMoney(row.priceCents, currency)}</p>
		{/if}
	</div>
{/each}

<style>
	.label-sheet {
		break-inside: avoid;
		page-break-inside: avoid;
		margin-bottom: 0.15in;
		padding: 0.1in;
		border: 1px dashed #d5d9d9;
	}
	.store {
		margin: 0;
		font-size: 0.55rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #565959;
	}
	.title {
		margin: 0.15rem 0;
		font-size: 0.65rem;
		font-weight: 600;
		line-height: 1.2;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.price {
		margin: 0.2rem 0 0;
		font-size: 0.7rem;
		font-weight: 700;
	}
	.label-sheet[data-profile='label-2x1'] .title {
		font-size: 0.5rem;
		-webkit-line-clamp: 1;
		line-clamp: 1;
	}
	@media print {
		.label-sheet {
			border: none;
			margin-bottom: 0;
		}
		.label-sheet + .label-sheet {
			break-before: page;
			page-break-before: always;
		}
	}
</style>