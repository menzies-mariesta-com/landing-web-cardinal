<script lang="ts">
	import { enhance } from '$app/forms';
	import { navigating } from '$app/state';
	import {
		buildSellerOnboardingMetrics,
		sellerHealthScore,
		sellerOnboardingEmptyState,
		type SellerOnboardingProfile
	} from '#lib/domain/seller-onboarding.ts';
	import type { SellerActionMetric } from '#lib/domain/seller-dashboard.ts';

	let {
		profile,
		payouts,
		permissions,
		shopQuery = '',
		actionResult
	}: {
		profile: SellerOnboardingProfile;
		payouts: { ledgerReachable: boolean };
		permissions: { canExport: boolean };
		shopQuery?: string;
		actionResult?: Record<string, unknown> & {
			message?: string;
			saved?: boolean;
			conflict?: boolean;
			dismissedTips?: string[];
		};
	} = $props();

	let dismissedTips = $state(new Set<string>());
	let undoToast = $state<{ tips: string[] } | null>(null);
	let conflictBanner = $state<string | null>(null);

	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(
		buildSellerOnboardingMetrics({ profile, payouts, permissions })
	);
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerOnboardingEmptyState(profile));

	const tips = [
		{ id: 'logo', label: 'Add a logo in shop settings after launch' },
		{ id: 'payouts', label: 'Connect payout details before your first order' },
		{ id: 'policies', label: 'Review return policy defaults for your category' }
	] as const;

	const visibleTips = $derived(tips.filter((t) => !dismissedTips.has(t.id)));

	function toneClass(tone: SellerActionMetric['tone']) {
		if (tone === 'urgent') return 'border-rose-300 bg-rose-50';
		if (tone === 'attention') return 'border-amber-300 bg-amber-50';
		return 'border-border bg-surface';
	}

	function hrefWithShop(path: string) {
		return `${path}${shopQuery}`;
	}

	$effect(() => {
		if (actionResult?.dismissedTips?.length) {
			const tips = actionResult.dismissedTips as string[];
			undoToast = { tips };
			for (const id of tips) dismissedTips.add(id);
		}
		if (actionResult?.conflict) conflictBanner = (actionResult.message as string) ?? 'Profile changed elsewhere.';
		if (actionResult?.saved) conflictBanner = null;
	});
</script>

<div class="mx-auto max-w-lg space-y-6 pb-28 sm:pb-0" aria-busy={loading}>
	<header>
		<h1 class="text-xl font-bold text-ink">Set up your shop</h1>
		<p class="mt-1 text-sm text-ink-muted">{health.summary}</p>
	</header>

	{#if !payouts.ledgerReachable}
		<div class="rounded-md border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
			Payout preview is offline. Finish onboarding now — balances appear when the ledger reconnects.
		</div>
	{/if}

	{#if conflictBanner}
		<div class="rounded-md border border-rose-400 bg-rose-50 px-4 py-3 text-sm text-rose-900" role="alert">
			{conflictBanner}
		</div>
	{/if}

	{#if loading}
		<div class="space-y-3" aria-hidden="true">
			<div class="c-card h-24 animate-pulse bg-surface-muted"></div>
			<div class="c-card h-64 animate-pulse bg-surface-muted"></div>
		</div>
	{:else}
		<div class="c-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<p class="text-xs font-semibold uppercase tracking-wide text-ink-muted">Setup health</p>
				<p class="text-4xl font-bold tabular-nums text-ink">{health.score}</p>
			</div>
			<div class="h-3 max-w-xs flex-1 overflow-hidden rounded-full bg-surface-muted">
				<div class="h-full rounded-full bg-brand transition-all duration-500" style={`width: ${health.score}%`}></div>
			</div>
		</div>

		{#if empty}
			<section class="c-card border-dashed p-8 text-center">
				<h2 class="text-lg font-bold text-ink">{empty.title}</h2>
				<p class="mt-2 text-sm text-ink-muted">{empty.body}</p>
				<a class="c-btn-primary mt-6 inline-flex min-h-11 px-6" href={empty.ctaHref}>{empty.ctaLabel}</a>
			</section>
		{/if}

		<ul class="grid gap-3 sm:grid-cols-2">
			{#each metrics as m (m.id)}
				<li>
					<a
						class="c-card block min-h-[5rem] border p-4 no-underline transition hover:shadow-md {toneClass(m.tone)}"
						href={m.href.startsWith('#') ? m.href : hrefWithShop(m.href)}
					>
						<p class="text-xs text-ink-muted">{m.label}</p>
						<p class="text-2xl font-bold tabular-nums text-ink">{m.value}</p>
						<p class="mt-1 text-xs text-ink-muted">{m.hint}</p>
					</a>
				</li>
			{/each}
		</ul>

		{#if visibleTips.length > 0}
			<form method="post" action="?/dismissTips" class="c-card space-y-3 p-5">
				<p class="text-sm font-bold text-ink">Optional tips</p>
				{#each visibleTips as tip (tip.id)}
					<label class="flex items-start gap-2 text-sm text-ink-muted">
						<input type="checkbox" name="tipId" value={tip.id} class="mt-1" />
						{tip.label}
					</label>
				{/each}
				<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Dismiss selected</button>
			</form>
		{/if}

		<form
			id="onboarding-form"
			method="post"
			action="?/complete"
			class="c-card space-y-4 p-5"
			use:enhance
		>
			{#if actionResult?.message && !actionResult.conflict}
				<p class="text-sm text-red-600">{actionResult.message}</p>
			{/if}
			<label id="field-displayName" class="block text-xs font-medium text-ink-muted">
				Shop name
				<input
					class="c-input mt-1"
					name="displayName"
					value={profile.displayName}
					required
					oninput={(e) => {
						const fd = new FormData();
						fd.set('displayName', e.currentTarget.value);
						fd.set('slug', profile.slug);
						fd.set('description', profile.description);
						fd.set('updatedAt', profile.updatedAtIso ?? '');
						void fetch('?/autosave', { method: 'POST', body: fd });
					}}
				/>
			</label>
			<label id="field-slug" class="block text-xs font-medium text-ink-muted">
				URL slug
				<input class="c-input mt-1 font-mono text-sm" name="slug" value={profile.slug} />
			</label>
			<label id="field-description" class="block text-xs font-medium text-ink-muted">
				About
				<textarea class="c-input mt-1" name="description" rows="3">{profile.description}</textarea>
			</label>
			<input type="hidden" name="updatedAt" value={profile.updatedAtIso ?? ''} />
			<div id="onboarding-submit" class="hidden sm:block">
				<button class="c-btn-primary w-full min-h-11" type="submit">Open seller dashboard</button>
			</div>
		</form>

		{#if permissions.canExport}
			<form id="export-profile" method="post" action="?/exportCsv" class="text-center">
				<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Export profile CSV</button>
			</form>
		{/if}
	{/if}
</div>

{#if undoToast}
	<div class="fixed bottom-24 left-4 right-4 z-40 flex items-center justify-between gap-3 rounded-md border border-border bg-ink px-4 py-3 text-sm text-surface shadow-lg sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-md">
		<span>Tips dismissed</span>
		<form
			method="post"
			action="?/undoDismissTips"
			use:enhance={() => () => {
				if (undoToast) {
					for (const id of undoToast.tips) dismissedTips.delete(id);
					dismissedTips = new Set(dismissedTips);
				}
				undoToast = null;
			}}
		>
			{#each undoToast.tips as tip (tip)}
				<input type="hidden" name="tipId" value={tip} />
			{/each}
			<button type="submit" class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}

<div class="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface p-4 sm:hidden">
	<button form="onboarding-form" type="submit" class="c-btn-primary min-h-11 w-full">Open seller dashboard</button>
</div>