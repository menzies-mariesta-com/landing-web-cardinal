<script lang="ts">
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
</script>

{#if form?.message}<p class="mb-4 text-sm text-red-600">{form.message}</p>{/if}

<section class="c-card mb-8 p-5">
	<h2 class="text-sm font-bold text-ink">Create platform shop</h2>
	<form method="post" action="?/createPlatform" class="mt-4 flex flex-wrap gap-2">
		<input class="c-input" name="displayName" placeholder="Display name" />
		<input class="c-input" name="slug" placeholder="slug" />
		<button class="c-btn-primary c-btn-sm" type="submit">Create</button>
	</form>
</section>

<table class="c-table">
	<thead>
		<tr>
			<th>Shop</th>
			<th>Status</th>
			<th>Platform</th>
			<th></th>
		</tr>
	</thead>
	<tbody>
		{#each data.organizations as org (org.id)}
			<tr>
				<td>
					<a class="font-medium no-underline hover:text-brand" href="/s/{org.slug}">{org.displayName}</a>
					<p class="font-mono text-xs text-ink-muted">{org.slug}</p>
				</td>
				<td>{org.status}</td>
				<td>{org.isPlatform ? 'Yes' : '—'}</td>
				<td class="text-right">
					{#if org.status === 'suspended'}
						<form method="post" action="?/activate" class="inline">
							<input type="hidden" name="organizationId" value={org.id} />
							<button class="c-btn-secondary c-btn-sm" type="submit">Activate</button>
						</form>
					{:else}
						<form method="post" action="?/suspend" class="inline">
							<input type="hidden" name="organizationId" value={org.id} />
							<button class="c-btn-ghost c-btn-sm text-red-700" type="submit">Suspend</button>
						</form>
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>