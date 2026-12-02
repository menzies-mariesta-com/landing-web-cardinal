<script lang="ts">
	import type { PageProps } from './$types';
	import { PRINT_PROFILES } from '#lib/print/registry.ts';

	let { data }: PageProps = $props();
</script>

<div class="mx-auto max-w-lg p-6">
	<h1 class="text-lg font-bold text-ink">Print order {data.payload.order.orderNumber}</h1>
	<p class="mt-1 text-sm text-ink-muted">Choose a document. Pick a printer profile on the next screen.</p>
	<ul class="c-card mt-6 divide-y divide-border">
		{#each data.documents as doc (doc.id)}
			<li>
				<a
					class="flex flex-col gap-0.5 p-4 no-underline hover:bg-surface-muted"
					href="/admin/orders/{data.payload.order.id}/print/{doc.id}"
				>
					<span class="font-medium text-ink">{doc.title}</span>
					<span class="text-xs text-ink-muted">{doc.description}</span>
					<span class="text-xs text-brand">
						Default: {PRINT_PROFILES[doc.defaultProfile].label}
					</span>
				</a>
			</li>
		{/each}
	</ul>
	<a class="c-btn-secondary c-btn-sm mt-6 inline-flex" href="/admin/orders/{data.payload.order.id}">← Order detail</a>
</div>