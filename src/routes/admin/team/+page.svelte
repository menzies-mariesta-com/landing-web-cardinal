<script lang="ts">
	import { page } from '$app/state';
	import { filterAdminRows } from '#lib/admin/filter.ts';
	import AdminBulkListToolbar from '#lib/components/admin/AdminBulkListToolbar.svelte';
	import AdminBulkRowCheckbox from '#lib/components/admin/AdminBulkRowCheckbox.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminEmptyQueue from '#lib/components/admin/AdminEmptyQueue.svelte';
	import AdminFilterBar from '#lib/components/admin/AdminFilterBar.svelte';
	import AdminIfCan from '#lib/components/admin/AdminIfCan.svelte';
	import AdminResponsiveTable from '#lib/components/admin/AdminResponsiveTable.svelte';
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import { ADMIN_PERMISSION_MATRIX } from '#lib/domain/admin-permissions.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const resources = Object.keys(ADMIN_PERMISSION_MATRIX) as (keyof typeof ADMIN_PERMISSION_MATRIX)[];
	const q = $derived(page.url.searchParams.get('q') ?? '');
	const invites = $derived(filterAdminRows(data.invites, q, (i) => [i.email, i.groupIds.join(' ')].join(' ')));
	let selected = $state(new Set<string>());

	function onRowSelect(id: string, checked: boolean) {
		const next = new Set(selected);
		if (checked) next.add(id);
		else next.delete(id);
		selected = next;
	}
</script>

<AdminFilterBar placeholder="Search invites & members…" />

<div class="mb-4 flex flex-wrap gap-2 text-sm">
	<span class="c-badge">{data.groups.length} groups</span>
	<span class="c-badge">{data.members.length} memberships</span>
	<span class="c-badge">{data.invites.length} pending invites</span>
</div>

<AdminIfCan permission="team:invite">
<section class="c-card p-5">
	<h2 class="text-sm font-bold text-ink">Invite teammate</h2>
	<p class="mt-1 text-xs text-ink-muted">
		Requires <code class="rounded bg-surface-muted px-1">team:invite</code>. Email includes sign-in options (Google, email
		OTP, and other providers you configured).
	</p>
	<form method="post" action="?/invite" class="mt-4 grid gap-3 md:grid-cols-2">
		<input class="c-input" type="email" name="email" placeholder="colleague@example.com" required />
		<HoverSelect
			name="groupId"
			required
			placeholder="Assign group…"
			options={data.groups.map((g) => ({ value: String(g.id), label: g.name }))}
		/>
		<textarea class="c-input md:col-span-2" name="message" rows="2" placeholder="Optional note in the invite email"></textarea>
		<button class="c-btn-primary c-btn-sm md:w-fit" type="submit">Send invite</button>
	</form>
</section>
</AdminIfCan>

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Pending invites</h2>
	{#if invites.length === 0}
		<div class="mt-3">
			<AdminEmptyQueue title="No pending invites" href="/admin/team" linkLabel="Invite someone" />
		</div>
	{:else}
	<AdminBulkListToolbar ids={invites.map((i) => i.id)} {selected} onselectedchange={(n) => (selected = n)} label="invites" />
	<AdminResponsiveTable>
		{#snippet children()}
	<table class="c-table">
		<thead>
			<tr>
				<th class="w-8"></th>
				<th>Email</th>
				<th>Groups</th>
				<th>Expires</th>
				<th></th>
			</tr>
		</thead>
		<tbody>
			{#each invites as inv (inv.id)}
				<tr>
					<td>
						<AdminBulkRowCheckbox id={inv.id} checked={selected.has(String(inv.id))} onchange={onRowSelect} />
					</td>
					<td class="font-mono text-xs">{inv.email}</td>
					<td class="text-xs">{inv.groupIds.join(', ')}</td>
					<td class="text-xs text-ink-muted"><AdminDateTime value={inv.expiresAt} /></td>
					<td>
						<AdminIfCan permission="team:invite">
						<form method="post" action="?/revokeInvite">
							<input type="hidden" name="id" value={inv.id} />
							<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Revoke</button>
						</form>
						</AdminIfCan>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
		{/snippet}
	</AdminResponsiveTable>
	{/if}
</section>

<section class="mt-8">
	<div class="flex flex-wrap items-baseline justify-between gap-2">
		<h2 class="text-sm font-bold text-ink">Staff effective permissions</h2>
		<a class="c-btn-secondary c-btn-sm no-underline" href="/admin/team/matrix">Download staff matrix CSV</a>
	</div>
	<p class="mt-1 text-xs text-ink-muted">Union of group permissions per teammate (what the server enforces).</p>
	<div class="c-card mt-3 overflow-x-auto">
		<table class="c-table text-xs">
			<thead>
				<tr>
					<th>Staff</th>
					<th>Role</th>
					<th>Grants</th>
				</tr>
			</thead>
			<tbody>
				{#each data.staffEffective as row (row.userId)}
					<tr>
						<td>
							<span class="font-medium">{row.name}</span>
							<span class="block font-mono text-ink-muted">{row.email}</span>
						</td>
						<td class="capitalize">{row.role}</td>
						<td class="font-mono text-[10px] leading-relaxed text-ink-muted">{row.permissions.join(', ')}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<section class="mt-8">
	<h2 class="text-sm font-bold text-ink">Permission matrix</h2>
	<p class="mt-1 text-xs text-ink-muted">Each action is enforced server-side on admin routes and forms.</p>
	<div class="c-card mt-3 overflow-x-auto">
		<table class="c-table text-xs">
			<thead>
				<tr>
					<th>Area</th>
					{#each resources as r (r)}
						<th class="capitalize">{r}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				<tr>
					<td class="font-medium">Actions</td>
					{#each resources as r (r)}
						<td class="align-top">
							<ul class="space-y-0.5">
								{#each ADMIN_PERMISSION_MATRIX[r] as action (action)}
									<li><code class="text-[10px]">{r}:{action}</code></li>
								{/each}
							</ul>
						</td>
					{/each}
				</tr>
			</tbody>
		</table>
	</div>
</section>

<section class="mt-8 space-y-6">
	<h2 class="text-sm font-bold text-ink">Groups &amp; checklists</h2>
	{#each data.groups as g (g.id)}
		<div class="c-card p-5">
			<div class="flex flex-wrap items-baseline justify-between gap-2">
				<h3 class="font-semibold text-ink">{g.name}</h3>
				<span class="font-mono text-xs text-ink-muted">{g.slug}{g.isSystem ? ' · system' : ''}</span>
			</div>
			<p class="mt-1 text-xs text-ink-muted">{g.memberCount} members · {g.permissions.length} permissions</p>

			{#if !g.isSystem}
				<AdminIfCan permission="team:manage_groups">
				<form method="post" action="?/updateGroup" class="mt-4">
					<input type="hidden" name="groupId" value={g.id} />
					<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
						{#each resources as resource (resource)}
							<fieldset class="rounded-sm border border-border p-3">
								<legend class="px-1 text-xs font-semibold capitalize text-ink">{resource}</legend>
								<ul class="mt-2 space-y-1">
									{#each ADMIN_PERMISSION_MATRIX[resource] as action (action)}
										{@const perm = `${resource}:${action}`}
										<li>
											<label class="flex items-center gap-2 text-xs text-ink-muted">
												<input
													type="checkbox"
													name="permissions"
													value={perm}
													checked={g.permissions.includes(perm)}
												/>
												{action}
											</label>
										</li>
									{/each}
								</ul>
							</fieldset>
						{/each}
					</div>
					<button class="c-btn-secondary c-btn-sm mt-4" type="submit">Save group permissions</button>
				</form>
				</AdminIfCan>
			{:else}
				<p class="mt-2 text-xs text-ink-muted">Store owners group includes all permissions and cannot be edited.</p>
			{/if}
		</div>
	{/each}
</section>

<AdminIfCan permission="team:manage_groups">
<section class="c-card mt-8 p-5">
	<h2 class="text-sm font-bold text-ink">Create group</h2>
	<form method="post" action="?/createGroup" class="mt-4 space-y-4">
		<div class="flex flex-wrap gap-3">
			<input class="c-input" name="name" placeholder="Group name" required />
			<input class="c-input" name="slug" placeholder="slug" required />
		</div>
		<div class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
			{#each resources as resource (resource)}
				<fieldset class="rounded-sm border border-border p-3">
					<legend class="px-1 text-xs font-semibold capitalize text-ink">{resource}</legend>
					<ul class="mt-2 space-y-1">
						{#each ADMIN_PERMISSION_MATRIX[resource] as action (action)}
							{@const perm = `${resource}:${action}`}
							<li>
								<label class="flex items-center gap-2 text-xs text-ink-muted">
									<input type="checkbox" name="permissions" value={perm} />
									{action}
								</label>
							</li>
						{/each}
					</ul>
				</fieldset>
			{/each}
		</div>
		<button class="c-btn-primary c-btn-sm" type="submit">Create group</button>
	</form>
</section>
</AdminIfCan>

<section class="mt-8 c-card overflow-x-auto">
	<h2 class="border-b border-border px-4 py-3 text-sm font-bold text-ink">Members</h2>
	<table class="c-table text-sm">
		<thead>
			<tr>
				<th>User</th>
				<th>Role</th>
				<th>Group ID</th>
			</tr>
		</thead>
		<tbody>
			{#each data.members as m (m.userId + String(m.groupId))}
				<tr>
					<td>
						<span class="font-medium">{m.name}</span>
						<span class="block font-mono text-xs text-ink-muted">{m.email}</span>
					</td>
					<td class="capitalize">{m.role}</td>
					<td class="font-mono text-xs">{m.groupId}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>