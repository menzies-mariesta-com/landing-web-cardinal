<script lang="ts">
	import { navigating } from '$app/state';
	import AccountUxShell from '#lib/components/account/AccountUxShell.svelte';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildPartnershipMetrics,
		partnershipEmptyState,
		sellerHealthScore
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps = $props();
	const form = $derived(rawForm ?? undefined);
	const app = $derived(data.application);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildPartnershipMetrics(data.ux.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(partnershipEmptyState(data.ux.stats));
	let undoToast = $state<string[] | null>(null);
	let conflictBanner = $state<string | null>(null);

	$effect(() => {
		if (form && 'conflict' in form && form.conflict) conflictBanner = String(form.message);
		if (form?.dismissedTips) undoToast = form.dismissedTips as string[];
		if (form?.exportCsv && form.filename) {
			const blob = new Blob([String(form.exportCsv)], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = String(form.filename);
			a.click();
			URL.revokeObjectURL(url);
		}
	});
</script>

<AccountUxShell route="/account/partnership" a11yRoute="/account/partnership" implemented={[]}>
	<SellerUxShell
		title="Sell on Cardinal"
		subtitle={health.summary}
		healthLabel="Application health"
		{loading}
		{health}
		{metrics}
		{empty}
		payoutsReachable={data.ux.payouts.ledgerReachable}
		conflictMessage={conflictBanner}
		canExport={true}
		exportHref="?/exportCsv"
		mobilePrimaryLabel="Save draft"
		mobilePrimaryHref="#partnership-form"
	>
		{#snippet children()}
			<p class="text-sm text-ink-muted">One approved shop per account.</p>
			{#if form?.message}<p class="text-sm text-red-600">{form.message}</p>{/if}
			{#if app.status === 'approved'}
				<div id="partnership-cta" class="c-card space-y-3 p-5">
					<p class="font-medium text-ink">You’re approved.</p>
					<p class="text-sm text-ink-muted">
						Purchase your seller plan to unlock dashboard features, then finish shop setup.
					</p>
					<div class="flex flex-wrap gap-2">
						<a class="c-btn-primary min-h-11 inline-flex items-center" href="/seller/plan">Purchase seller plan</a>
						<form method="post" action="?/continueSetup">
							<button class="c-btn-secondary min-h-11" type="submit">Create your shop</button>
						</form>
					</div>
				</div>
			{:else if app.status === 'rejected'}
				<p class="text-sm text-ink-muted">Application not approved. Contact support to reapply.</p>
			{:else if app.status === 'in_review' || app.status === 'submitted'}
				<p id="partnership-status" class="text-sm text-ink-muted">Status: <strong>{app.status}</strong></p>
			{:else}
				<form method="post" action="?/dismissTips" class="c-card mb-4 space-y-2 p-4">
					<label class="flex gap-2 text-sm"><input type="checkbox" name="tipId" value="plan" /> Pick plan first</label>
					<label class="flex gap-2 text-sm"><input type="checkbox" name="tipId" value="payout" /> Add payout notes</label>
					<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Dismiss tips</button>
				</form>
				<form id="partnership-form" method="post" action="?/save" class="c-card grid gap-4 p-5 md:grid-cols-2">
					<input type="hidden" name="applicationId" value={app.id} />
					<input type="hidden" name="updatedAt" value={app.updatedAt.toISOString()} />
					<label class="md:col-span-2 text-xs font-medium text-ink-muted">
						Plan
						<select class="c-select mt-1" name="planSlug">
							{#each data.plans as plan (plan.id)}
								<option value={plan.slug} selected={app.planId === plan.id}>{plan.name}</option>
							{/each}
						</select>
					</label>
					<label class="text-xs font-medium text-ink-muted">
						Business name
						<input
							class="c-input mt-1"
							name="businessName"
							value={app.businessName ?? ''}
							required
							onchange={(e) => {
								const fd = new FormData();
								fd.set('applicationId', String(app.id));
								fd.set('businessName', e.currentTarget.value);
								void fetch('?/autosave', { method: 'POST', body: fd });
							}}
						/>
					</label>
					<label class="text-xs font-medium text-ink-muted">
						Contact phone
						<input class="c-input mt-1" name="contactPhone" value={app.contactPhone ?? ''} />
					</label>
					<label class="md:col-span-2 text-xs font-medium text-ink-muted">
						Categories
						<input class="c-input mt-1" name="intendedCategories" value={app.intendedCategories ?? ''} />
					</label>
					<label class="md:col-span-2 text-xs font-medium text-ink-muted">
						Payout notes
						<textarea class="c-input mt-1" name="payoutNotes" rows="2">{app.payoutNotes ?? ''}</textarea>
					</label>
					<div class="md:col-span-2">
						<button class="c-btn-secondary min-h-11" type="submit">Save draft</button>
					</div>
				</form>
				<form method="post" action="?/submit" class="mt-4">
					<input type="hidden" name="applicationId" value={app.id} />
					<button class="c-btn-primary min-h-11" type="submit">Submit application</button>
				</form>
			{/if}
			<p class="mt-4 text-sm"><a class="text-brand" href="/sell">View public pricing</a></p>
		{/snippet}
	</SellerUxShell>
</AccountUxShell>

{#if undoToast}
	<div class="fixed bottom-6 right-4 z-40 flex gap-2 rounded-md bg-ink px-4 py-3 text-sm text-surface">
		<span>Tips dismissed</span>
		<form method="post" action="?/undoDismissTips">
			<button class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}