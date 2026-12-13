<script lang="ts">
	import AdminStickySaveBar from '#lib/components/admin/AdminStickySaveBar.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	const hero = $derived(data.blocks.find((b) => b.kind === 'hero'));

	function planLabel(planId: number | null | undefined) {
		if (!planId) return '—';
		return data.plans.find((p) => p.id === planId)?.name ?? `#${planId}`;
	}
</script>

{#if form?.message}<p class="text-sm text-red-600">{form.message}</p>{/if}

<section class="c-card mb-8 p-5">
	<h2 class="text-sm font-bold text-ink">Public hero (/sell)</h2>
	{#if hero}
		<form id="adm-partnership-hero" method="post" action="?/saveHero" class="mt-4 space-y-3">
			<input type="hidden" name="id" value={hero.id} />
			<label class="text-sm">
				Headline
				<input class="c-input mt-1" name="title" value={hero.title ?? ''} />
			</label>
			<label class="text-sm">
				Body copy
				<textarea class="c-input mt-1" name="body" rows="3">{hero.body ?? ''}</textarea>
			</label>
		</form>
		<AdminStickySaveBar formId="adm-partnership-hero" label="Save sell page hero" />
	{/if}
</section>

<section class="c-card mb-8 p-5">
	<h2 class="text-sm font-bold text-ink">Seller plans</h2>
	<p class="mt-2 text-sm text-ink-muted">
		Create and publish seller tiers alongside consumer membership in
		<a class="text-brand" href="/admin/membership?tab=seller">Admin → Plans → Seller plans</a>.
		Active plans surface on <a class="text-brand" href="/pricing#seller">pricing</a>. Applications from that form land here.
	</p>
</section>

<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">Applications</h2>
	<ul class="mt-4 space-y-4 text-sm">
		{#each data.applications as app (app.id)}
			<li class="c-card border border-border p-4">
				<p class="font-medium">#{app.id} — {app.businessName ?? '—'}</p>
				<p class="text-xs text-ink-muted">Status: {app.status}</p>
				<dl class="mt-3 grid gap-2 text-xs md:grid-cols-2">
					<div>
						<dt class="font-medium text-ink-muted">Seller plan</dt>
						<dd class="text-ink">{planLabel(app.planId)}</dd>
					</div>
					<div>
						<dt class="font-medium text-ink-muted">Contact phone</dt>
						<dd class="text-ink">{app.contactPhone?.trim() || '—'}</dd>
					</div>
					<div class="md:col-span-2">
						<dt class="font-medium text-ink-muted">Intended categories</dt>
						<dd class="text-ink">{app.intendedCategories?.trim() || '—'}</dd>
					</div>
					<div class="md:col-span-2">
						<dt class="font-medium text-ink-muted">Payout notes</dt>
						<dd class="text-ink whitespace-pre-wrap">{app.payoutNotes?.trim() || '—'}</dd>
					</div>
				</dl>
				{#if app.status === 'in_review' || app.status === 'submitted'}
					<form method="post" action="?/review" class="mt-3 flex flex-wrap gap-2">
						<input type="hidden" name="applicationId" value={app.id} />
						<label class="min-w-[12rem] flex-1 text-sm">
							Internal review note
							<input class="c-input mt-1" name="reviewNotes" placeholder="Optional" />
						</label>
						<button class="c-btn-primary c-btn-sm" name="decision" value="approve" type="submit">Approve</button>
						<button class="c-btn-secondary c-btn-sm" name="decision" value="reject" type="submit">Reject</button>
					</form>
				{/if}
			</li>
		{:else}
			<li class="text-ink-muted">No applications yet.</li>
		{/each}
	</ul>
</section>