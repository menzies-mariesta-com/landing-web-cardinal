<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminSoftUndoButton from '#lib/components/admin/AdminSoftUndoButton.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const q = $derived(page.url.searchParams.get('q') ?? '');
	const reviews = $derived(
		filterAdminRows(data.reviews, q, (r) => [r.title ?? '', r.body, String(r.id)].join(' '))
	);
	let selected = $state(new Set<string>());

	function submitReviewAction(action: 'approve' | 'reject', id: number) {
		const form = document.createElement('form');
		form.method = 'POST';
		form.action = `?/${action}`;
		const input = document.createElement('input');
		input.type = 'hidden';
		input.name = 'id';
		input.value = String(id);
		form.appendChild(input);
		document.body.appendChild(form);
		form.submit();
	}
</script>

<AdminFilterBar placeholder="Search pending reviews…" />

<div class="mb-4 text-sm">
	<span class="c-badge">{reviews.length} pending</span>
</div>

{#if reviews.length === 0}
	<AdminEmptyQueue title="Queue clear" message="No reviews waiting for moderation." href="/" linkLabel="View storefront" />
{:else}
	<AdminBulkListToolbar ids={reviews.map((r) => r.id)} {selected} onselectedchange={(n) => (selected = n)} label="reviews">
		{#snippet actions({ selected: picked })}
			{#each [...picked] as id (id)}
				<AdminSoftUndoButton label={`Approve #${id}`} onsubmit={() => submitReviewAction('approve', Number(id))}>
					Approve #{id}
				</AdminSoftUndoButton>
			{/each}
		{/snippet}
	</AdminBulkListToolbar>

	<div class="space-y-4">
		{#each reviews as r (r.id)}
			<article class="c-card p-5">
				<div class="flex flex-wrap items-start justify-between gap-3">
					<div>
						<StarRating value={r.rating} />
						{#if r.reportCount > 0}
							<span class="c-badge ml-2 border-amber-200 bg-amber-50 text-amber-900">{r.reportCount} report(s)</span>
						{/if}
						{#if r.title}
							<p class="mt-2 font-semibold text-ink">{r.title}</p>
						{/if}
						<p class="mt-2 text-sm text-ink">{r.body}</p>
					</div>
					<div class="text-right text-xs text-ink-muted">
						<p><AdminDateTime value={r.createdAt} /></p>
						<p class="mt-1 font-mono">Review #{r.id}</p>
					</div>
				</div>
				<dl class="mt-4 grid gap-2 border-t border-border pt-4 text-xs sm:grid-cols-2">
					<div>
						<dt class="text-ink-muted">Product</dt>
						<dd>
							{#if r.product}
								<a class="font-medium no-underline hover:text-brand" href={`/p/${r.product.slug}`}>{r.product.title}</a>
							{:else}
								ID {r.productId}
							{/if}
						</dd>
					</div>
					<div>
						<dt class="text-ink-muted">Customer</dt>
						<dd class="font-mono">{r.userId}</dd>
					</div>
				</dl>
				<div class="mt-4 flex flex-wrap gap-2">
					<AdminIfCan permission="reviews:approve">
						<AdminSoftUndoButton label="Approve review" onsubmit={() => submitReviewAction('approve', r.id)}>
							Approve
						</AdminSoftUndoButton>
					</AdminIfCan>
					<AdminIfCan permission="reviews:reject">
						<form method="post" action="?/reject">
							<input type="hidden" name="id" value={r.id} />
							<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Reject</button>
						</form>
					</AdminIfCan>
				</div>
			</article>
		{/each}
	</div>
{/if}

{#if data.replyCandidates.length}
	<section class="mt-12 space-y-4">
		<h2 class="text-lg font-bold text-ink">Official replies (live reviews)</h2>
		<p class="text-sm text-ink-muted">Published reviews without a store response yet.</p>
		{#each data.replyCandidates as r (r.id)}
			<article class="c-card p-5">
				<div class="flex flex-wrap items-center gap-2">
					<StarRating value={r.rating} />
					{#if r.product}
						<a class="text-sm text-brand no-underline" href={`/p/${r.product.slug}`}>{r.product.title}</a>
					{/if}
				</div>
				<p class="mt-2 text-sm text-ink">{r.body}</p>
				<AdminIfCan permission="reviews:reply">
					<form method="post" action="?/reply" class="mt-4 flex flex-col gap-2 sm:flex-row">
						<input type="hidden" name="id" value={r.id} />
						<textarea class="c-input min-h-[4rem] flex-1" name="body" placeholder="Official reply" required></textarea>
						<button type="submit" class="c-btn-primary c-btn-sm shrink-0">Post reply</button>
					</form>
				</AdminIfCan>
			</article>
		{/each}
	</section>
{/if}