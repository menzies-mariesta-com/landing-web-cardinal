<script lang="ts">
	import type { ProductSpecSection } from '#lib/domain/product-pdp.ts';
	import * as m from '#lib/paraglide/messages.js';

	type SpecRow = { label: string; value: string };

	let {
		specSections,
		extraRows = []
	}: {
		specSections: ProductSpecSection[];
		extraRows?: SpecRow[];
	} = $props();

	const mergedSections = $derived.by(() => {
		const sections = specSections.map((s) => ({ ...s, rows: [...s.rows] }));
		if (extraRows.length === 0) return sections;
		const existingLabels = new Set(
			sections.flatMap((s) => s.rows.map((r) => r.label.toLowerCase()))
		);
		const rows = extraRows.filter((r) => !existingLabels.has(r.label.toLowerCase()));
		if (rows.length === 0) return sections;
		const detailsIdx = sections.findIndex((s) => /detail/i.test(s.title));
		if (detailsIdx >= 0) {
			sections[detailsIdx] = { ...sections[detailsIdx], rows: [...sections[detailsIdx].rows, ...rows] };
			return sections;
		}
		return [...sections, { title: m.product_spec_details(), rows }];
	});

	const hasContent = $derived(mergedSections.some((s) => s.rows.length > 0));
</script>

{#if hasContent}
	<section class="c-container border-t border-border py-8">
		<h2 class="text-xl font-bold text-ink">{m.product_information_title()}</h2>
		<div class="mt-4 space-y-6">
			{#each mergedSections as section (section.title)}
				{#if section.rows.length}
					<div>
						<h3 class="text-sm font-bold text-ink">{section.title}</h3>
						<table class="c-table mt-2 max-w-3xl">
							<tbody>
								{#each section.rows as row (row.label + row.value)}
									<tr>
										<th scope="row" class="w-[40%] font-medium text-ink-muted">{row.label}</th>
										<td class="text-ink">{row.value}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{/if}
			{/each}
		</div>
	</section>
{/if}