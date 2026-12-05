<script lang="ts">
	import { navigating } from '$app/state';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerSettingsMetrics,
		sellerHealthScore,
		sellerSettingsEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerSettingsMetrics(data.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerSettingsEmptyState(data.stats));
	let conflictBanner = $state<string | null>(null);

	$effect(() => {
		if (form && 'conflict' in form && form.conflict) conflictBanner = String(form.message);
		if (form?.auditExport && form.filename) {
			const blob = new Blob([String(form.auditExport)], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = String(form.filename);
			a.click();
			URL.revokeObjectURL(url);
		}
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

<SellerUxShell
	title="Shop settings"
	subtitle={health.summary}
	healthLabel="Settings health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	conflictMessage={conflictBanner}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="Save profile"
	mobilePrimaryHref="#settings-profile"
>
	{#snippet children()}
		{#if form?.saved}<p class="text-sm text-emerald-700">Saved.</p>{/if}
		{#if form?.createdKey}
			<p class="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
				Copy API key now: <code class="break-all font-mono text-xs">{form.createdKey}</code>
			</p>
		{/if}
		<form id="settings-profile" method="post" action="?/save" class="c-card max-w-xl space-y-4 p-5">
			<input type="hidden" name="updatedAt" value={data.organization.updatedAt.toISOString()} />
			<label class="block text-xs font-medium text-ink-muted">
				Display name
				<input
					class="c-input mt-1"
					name="displayName"
					value={data.organization.displayName}
					onchange={(e) => {
						const fd = new FormData();
						fd.set('displayName', e.currentTarget.value);
						fd.set('updatedAt', data.organization.updatedAt.toISOString());
						void fetch('?/autosave', { method: 'POST', body: fd });
					}}
				/>
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				About
				<textarea class="c-input mt-1" name="description" rows="3">{data.organization.description ?? ''}</textarea>
			</label>
			<label class="block text-xs font-medium text-ink-muted">
				Return policy
				<textarea class="c-input mt-1" name="returnPolicy" rows="3">{data.organization.returnPolicy ?? ''}</textarea>
			</label>
			<button class="c-btn-primary c-btn-sm min-h-11" type="submit">Save</button>
		</form>
		<section id="settings-keys" class="c-card mt-8 max-w-xl space-y-4 p-5">
			<h2 class="text-sm font-bold text-ink">API keys</h2>
			<p class="text-xs text-ink-muted">Rate budget: {data.rateLimitPerMinute} requests/min.</p>
			<form method="post" action="?/createApiKey" class="flex flex-wrap gap-2">
				<input class="c-input min-h-11 flex-1" name="name" placeholder="Key label" required />
				<button class="c-btn-primary c-btn-sm min-h-11" type="submit">Create key</button>
			</form>
			<ul class="divide-y divide-border text-sm">
				{#each data.apiKeys as key (key.id)}
					<li class="flex items-center justify-between gap-2 py-2">
						<span>{key.name}</span>
						<form method="post" action="?/revokeApiKey">
							<input type="hidden" name="id" value={key.id} />
							<button class="c-btn-secondary c-btn-sm min-h-11" type="submit">Revoke</button>
						</form>
					</li>
				{/each}
			</ul>
		</section>
		<section class="c-card mt-6 max-w-xl space-y-3 p-5">
			<h2 class="text-sm font-bold text-ink">Signed audit export</h2>
			<form method="post" action="?/exportAudit">
				<button class="c-btn-secondary c-btn-sm min-h-11" type="submit">Export audit bundle</button>
			</form>
		</section>
		<p class="text-sm">
			<a class="text-brand" href="/s/{data.organization.slug}">View public shop</a>
		</p>
	{/snippet}
</SellerUxShell>