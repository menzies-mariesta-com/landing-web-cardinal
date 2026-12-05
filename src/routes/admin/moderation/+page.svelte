<script lang="ts">
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<h2 class="text-sm font-bold text-ink">Listing moderation</h2>
<p class="mt-1 text-xs text-ink-muted">Draft listings from marketplace sellers awaiting publish.</p>

<ul class="mt-6 space-y-4">
	{#each data.rows as row (row.product.id)}
		<li class="c-card flex flex-wrap items-center justify-between gap-3 p-4">
			<div>
				<p class="font-medium text-ink">{row.product.title}</p>
				<p class="text-xs text-ink-muted">
					{row.organization.displayName} · <span class="font-mono">{row.product.slug}</span>
				</p>
			</div>
			<div class="flex gap-2">
				<form method="post" action="?/approve">
					<input type="hidden" name="productId" value={row.product.id} />
					<button class="c-btn-primary c-btn-sm" type="submit">Approve</button>
				</form>
				<form method="post" action="?/reject">
					<input type="hidden" name="productId" value={row.product.id} />
					<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Reject</button>
				</form>
				<a class="c-btn-secondary c-btn-sm no-underline" href="/p/{row.product.slug}" target="_blank" rel="noopener"
					>Preview</a
				>
			</div>
		</li>
	{:else}
		<li class="text-sm text-ink-muted">No pending listings.</li>
	{/each}
</ul>