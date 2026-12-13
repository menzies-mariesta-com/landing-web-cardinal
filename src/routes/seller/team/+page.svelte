<script lang="ts">
	import { enhance } from '$app/forms';
	import { navigating } from '$app/state';
	import SellerUxShell from '#lib/components/seller/SellerUxShell.svelte';
	import {
		buildSellerTeamMetrics,
		sellerHealthScore,
		sellerTeamEmptyState
	} from '#lib/domain/seller-route-ux.ts';
	import type { ActionData, PageProps } from './$types';

	let { data, form: rawForm }: PageProps & { form?: ActionData } = $props();
	const form = $derived(rawForm ?? undefined);
	const loading = $derived(Boolean(navigating.to));
	const metrics = $derived(buildSellerTeamMetrics(data.stats));
	const health = $derived(sellerHealthScore(metrics));
	const empty = $derived(sellerTeamEmptyState(data.stats));
	let selected = $state(new Set<number>());
	let undoToast = $state<number[] | null>(null);

	$effect(() => {
		if (form?.undoBatch && form.batchIds) undoToast = form.batchIds as number[];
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
	title="Team"
	subtitle={health.summary}
	healthLabel="Team health"
	{loading}
	{health}
	{metrics}
	{empty}
	payoutsReachable={data.payouts.ledgerReachable}
	shopQuery={data.shopQuery}
	canExport={data.permissions.canExport}
	exportHref="?/exportCsv"
	mobilePrimaryLabel="Invite"
	mobilePrimaryHref="#team-invite"
>
	{#snippet children()}
		<section id="team-members" class="c-card p-5">
			<h2 class="text-sm font-bold text-ink">Members</h2>
			<ul class="mt-4 space-y-2 text-sm">
				{#each data.members as row (row.member.id)}
					<li class="flex justify-between border-b border-border pb-2 last:border-0">
						<span>{row.user.email}</span>
						<span class="capitalize text-ink-muted">{row.member.role}</span>
					</li>
				{/each}
			</ul>
		</section>
		<section id="team-invites" class="c-card mt-6 p-5">
			<h2 class="text-sm font-bold text-ink">Pending invites</h2>
			{#if data.permissions.canInvite && selected.size > 0}
				<form method="post" action="?/batchRevokeInvites" class="mt-2">
					{#each [...selected] as id (id)}
						<input type="hidden" name="inviteId" value={id} />
					{/each}
					<button type="submit" class="c-btn-secondary c-btn-sm min-h-11">Revoke selected</button>
				</form>
			{/if}
			<ul class="mt-4 space-y-2 text-sm text-ink-muted">
				{#each data.invites as inv (inv.id)}
					<li>
						{#if data.permissions.canInvite}
							<input
								type="checkbox"
								checked={selected.has(inv.id)}
								onchange={() => {
									const n = new Set(selected);
									if (n.has(inv.id)) n.delete(inv.id);
									else n.add(inv.id);
									selected = n;
								}}
							/>
						{/if}
						{inv.email} · expires {inv.expiresAt.toLocaleDateString()}
					</li>
				{:else}
					<li>None</li>
				{/each}
			</ul>
			{#if form?.inviteUrl}
				<p class="mt-2 rounded-sm bg-brand-soft px-3 py-2 text-sm break-all">{form.inviteUrl}</p>
			{/if}
			<form method="post" action="?/invite" class="mt-4 flex flex-wrap gap-2" id="team-invite-form">
				<input
					class="c-input min-h-11 flex-1"
					type="email"
					name="email"
					placeholder="colleague@example.com"
					required
					oninput={() => fetch('?/autosaveInviteEmail', { method: 'POST' })}
				/>
				<button class="c-btn-primary c-btn-sm min-h-11" type="submit">Send invite</button>
			</form>
		</section>
	{/snippet}
</SellerUxShell>

{#if undoToast}
	<div class="fixed bottom-24 right-4 z-40 flex gap-2 rounded-md bg-ink px-4 py-3 text-sm text-surface">
		<span>Invites revoked</span>
		<form method="post" action="?/undoBatch">
			{#each undoToast as id (id)}
				<input type="hidden" name="inviteId" value={id} />
			{/each}
			<button type="submit" class="c-btn-secondary c-btn-sm">Undo</button>
		</form>
	</div>
{/if}