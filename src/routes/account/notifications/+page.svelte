<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h2 class="text-lg font-bold text-ink">Notifications</h2>
		<form method="post" action="?/readAll">
			<button type="submit" class="c-btn-ghost c-btn-sm text-sm">Mark all read</button>
		</form>
	</div>
	<p class="mt-1 text-sm text-ink-muted">Order updates and account activity.</p>

	<ul class="mt-4 space-y-2">
		{#each data.notifications as n (n.id)}
			<li class="c-card p-4 {!n.readAt ? 'border-brand/30 bg-brand-soft/20' : ''}">
				<div class="flex flex-wrap items-start justify-between gap-2">
					<div>
						<p class="font-medium text-ink">{n.title}</p>
						{#if n.body}
							<p class="mt-1 text-sm text-ink-muted">{n.body}</p>
						{/if}
						<p class="mt-1 text-xs text-ink-muted">
							{new Date(n.createdAt).toLocaleString()}
						</p>
					</div>
					<div class="flex gap-2">
						{#if n.href}
							<a class="c-btn-secondary c-btn-sm no-underline" href={n.href}>View</a>
						{/if}
						{#if !n.readAt}
							<form method="post" action="?/read">
								<input type="hidden" name="id" value={n.id} />
								<button type="submit" class="c-btn-ghost c-btn-sm text-xs">Mark read</button>
							</form>
						{/if}
					</div>
				</div>
			</li>
		{:else}
			<li class="c-card p-4 text-sm text-ink-muted">No notifications yet. You'll see order updates here.</li>
		{/each}
	</ul>
</div>