<script lang="ts">
	import type { PolicyBlock, PolicySection } from '#lib/domain/policies.ts';

	let { sections, lastUpdated }: { sections: PolicySection[]; lastUpdated: string } = $props();

	function blockKey(block: PolicyBlock, index: number) {
		return `${block.kind}-${index}`;
	}
</script>

<article class="mx-auto max-w-5xl lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
	<nav class="c-card mb-8 h-fit p-4 text-sm lg:sticky lg:top-24" aria-label="On this page">
		<p class="font-semibold text-ink">On this page</p>
		<ul class="mt-2 space-y-1">
			{#each sections as section (section.id)}
				<li>
					<a class="text-brand no-underline hover:underline" href={`#${section.id}`}>{section.title}</a>
				</li>
			{/each}
		</ul>
		<p class="mt-3 text-xs text-ink-muted">Last updated {lastUpdated}</p>
	</nav>

	<div class="min-w-0 space-y-12">
		{#each sections as section (section.id)}
			<section id={section.id} class="scroll-mt-24 border-b border-border pb-12 last:border-0">
				<p class="text-[11px] font-semibold tracking-widest text-brand uppercase">Section</p>
				<h2 class="mt-1 text-xl font-bold text-ink md:text-2xl">{section.title}</h2>
				{#if section.lead}
					<p class="mt-2 text-sm leading-relaxed text-ink-muted">{section.lead}</p>
				{/if}
				<div class="mt-4 space-y-4 text-sm leading-relaxed text-ink">
					{#each section.blocks as block, i (blockKey(block, i))}
						{#if block.kind === 'p'}
							<p>{block.text}</p>
						{:else if block.kind === 'ul'}
							<ul class="list-disc space-y-2 pl-5 marker:text-brand">
								{#each block.items as item, j (j)}
									<li>{item}</li>
								{/each}
							</ul>
						{:else if block.kind === 'ol'}
							<ol class="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-brand">
								{#each block.items as item, j (j)}
									<li>{item}</li>
								{/each}
							</ol>
						{:else if block.kind === 'note'}
							<aside class="rounded-sm border border-brand/30 bg-brand-soft/50 px-4 py-3 text-ink">
								{block.text}
							</aside>
						{:else if block.kind === 'cards'}
							<div class="grid gap-3 sm:grid-cols-3">
								{#each block.items as card, j (j)}
									<div class="c-card border-brand/20 p-4 shadow-sm">
										<h3 class="text-sm font-bold text-ink">{card.title}</h3>
										<p class="mt-2 text-sm text-ink-muted">{card.body}</p>
									</div>
								{/each}
							</div>
						{:else if block.kind === 'table'}
							<div class="overflow-x-auto rounded-sm border border-border">
								<table class="c-table w-full text-left text-sm">
									{#if block.caption}
										<caption class="bg-surface px-4 py-2 text-left text-xs font-semibold text-ink-muted">
											{block.caption}
										</caption>
									{/if}
									<thead>
										<tr>
											{#each block.headers as h, j (j)}
												<th class="bg-surface px-3 py-2 font-semibold">{h}</th>
											{/each}
										</tr>
									</thead>
									<tbody>
										{#each block.rows as row, ri (ri)}
											<tr>
												{#each row as cell, ci (ci)}
													<td class="px-3 py-2 align-top text-ink-muted">{cell}</td>
												{/each}
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						{/if}
					{/each}
				</div>
			</section>
		{/each}
	</div>
</article>