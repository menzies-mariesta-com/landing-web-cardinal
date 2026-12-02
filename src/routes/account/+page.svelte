<script lang="ts">
	import ListPaginator from '#lib/components/account/ListPaginator.svelte';
	import OrderPaymentBadges from '#lib/components/account/OrderPaymentBadges.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import SocialProviderIcon from '#lib/components/auth/SocialProviderIcon.svelte';
	import { socialProviderLabels } from '#lib/components/auth/social-provider-icons.ts';
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let avatarBusy = $state(false);
	let avatarMessage = $state<string | null>(null);

	async function uploadAvatar(file: File) {
		avatarBusy = true;
		avatarMessage = null;
		try {
			const presign = await fetch('/api/account/avatar/presign', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ contentType: file.type, contentLength: file.size })
			});
			if (!presign.ok) throw new Error('Upload unavailable');
			const { url, key } = (await presign.json()) as { url: string; key: string };
			const put = await fetch(url, {
				method: 'PUT',
				headers: { 'Content-Type': file.type },
				body: file
			});
			if (!put.ok) throw new Error('Upload failed');
			const fd = new FormData();
			fd.set('storageKey', key);
			await fetch('?/setAvatar', { method: 'POST', body: fd });
			avatarMessage = 'Profile photo updated. Refresh if it does not appear yet.';
			location.reload();
		} catch (e) {
			avatarMessage = e instanceof Error ? e.message : 'Could not upload photo';
		}
		avatarBusy = false;
	}

	const dashboard = $derived(data.dashboard);
	const stats = $derived(dashboard?.stats);
	const profile = $derived(dashboard?.profile);

	const providerIds: StoreSocialProvider[] = ['google', 'microsoft', 'github', 'apple', 'facebook'];

	function providerLabel(id: string) {
		return socialProviderLabels[id as StoreSocialProvider] ?? id;
	}

	function isKnownProvider(id: string): id is StoreSocialProvider {
		return providerIds.includes(id as StoreSocialProvider);
	}
</script>

{#if dashboard && stats && profile}
	<div class="space-y-8">
		<section>
			<h2 class="text-lg font-bold text-ink">Account overview</h2>
			<p class="mt-1 text-sm text-ink-muted">
				Member since {new Date(profile.createdAt).toLocaleDateString(undefined, {
					month: 'long',
					day: 'numeric',
					year: 'numeric'
				})}
				· Last profile update {new Date(profile.updatedAt).toLocaleDateString()}
			</p>

			<div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
				<div class="c-card p-4">
					<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Orders</p>
					<p class="mt-1 text-2xl font-bold text-ink">{stats.orderCount}</p>
					<p class="mt-1 text-xs text-ink-muted">{stats.activeOrders} in progress</p>
				</div>
				<div class="c-card p-4">
					<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Lifetime spend</p>
					<p class="mt-1 text-2xl font-bold text-brand">
						<Price cents={stats.lifetimeSpendCents} />
					</p>
				</div>
				<div class="c-card p-4">
					<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Saved addresses</p>
					<p class="mt-1 text-2xl font-bold text-ink">{stats.addressCount}</p>
					<a class="mt-1 inline-block text-xs text-brand no-underline hover:underline" href="/account/addresses">
						Manage
					</a>
				</div>
				<div class="c-card p-4">
					<p class="text-xs font-medium tracking-wide text-ink-muted uppercase">Wish list</p>
					<p class="mt-1 text-2xl font-bold text-ink">{stats.wishlistCount}</p>
					<a class="mt-1 inline-block text-xs text-brand no-underline hover:underline" href="/account/wishlist">
						View all
					</a>
				</div>
			</div>
		</section>

		{#if data.isAdmin}
			<section class="c-card border-brand/30 bg-brand-soft/40 p-5">
				<h2 class="font-bold text-ink">Admin dashboard</h2>
				<p class="mt-1 text-sm text-ink-muted">
					You have {data.role} access to manage products, orders, and store settings.
				</p>
				<a
					href="/admin"
					target="_blank"
					rel="noopener noreferrer"
					class="c-btn-primary c-btn-sm mt-4 inline-flex"
				>
					Open admin dashboard
				</a>
			</section>
		{/if}

		<section>
			<div class="flex items-center justify-between gap-2">
				<h2 class="text-lg font-bold text-ink">Recent orders</h2>
				<a href="/account/orders" class="text-sm text-brand no-underline hover:underline">View all orders</a>
			</div>
			{#if data.orderHistory.items.length}
				<div class="c-card mt-3 overflow-x-auto">
					<table class="min-w-full text-left text-sm">
						<thead class="border-b border-border text-xs text-ink-muted uppercase">
							<tr>
								<th class="px-4 py-3 font-medium">Order</th>
								<th class="px-4 py-3 font-medium">Date</th>
								<th class="px-4 py-3 font-medium">Status</th>
								<th class="px-4 py-3 text-right font-medium">Total</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-border">
							{#each data.orderHistory.items as order (order.id)}
								<tr class="hover:bg-surface-muted">
									<td class="px-4 py-3">
										<a class="font-mono text-brand no-underline hover:underline" href={`/account/orders/${order.id}`}>
											{order.orderNumber}
										</a>
									</td>
									<td class="px-4 py-3 text-ink-muted">
										{new Date(order.placedAt).toLocaleDateString()}
									</td>
									<td class="px-4 py-3">
										<OrderPaymentBadges orderStatus={order.status} paymentStatus={order.paymentStatus} />
									</td>
									<td class="px-4 py-3 text-right font-medium">
										<Price cents={order.totalCents} />
									</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<ListPaginator
					page={data.orderHistory.page}
					pageSize={data.orderHistory.pageSize}
					total={data.orderHistory.total}
					basePath="/account"
				/>
			{:else}
				<p class="mt-3 text-sm text-ink-muted">You have not placed any orders yet.</p>
			{/if}
		</section>

		<section class="c-card p-5" data-uxa-feature="wishlist-stock">
			<h2 class="text-lg font-bold text-ink">Wish list snapshot</h2>
			<ul class="mt-3 space-y-2 text-sm">
				{#each data.wishlistPreview as row (row.item.id)}
					<li class="flex justify-between gap-2">
						<a class="text-brand no-underline" href={`/p/${row.product.slug}`}>{row.product.title}</a>
						<span class="text-xs {row.stockQty <= 0 ? 'text-red-700' : 'text-ink-muted'}">
							{row.stockQty <= 0 ? 'Out of stock' : `${row.stockQty} in stock`}
						</span>
					</li>
				{:else}
					<li class="text-ink-muted">Nothing saved yet.</li>
				{/each}
			</ul>
			<a href="/account/wishlist" class="mt-3 inline-block text-sm text-brand">Full wish list</a>
		</section>

		<section class="c-card p-5" data-uxa-feature="address-validation">
			<h2 class="text-lg font-bold text-ink">Myanmar addresses</h2>
			<p class="mt-1 text-sm text-ink-muted">We validate township, 5-digit postal codes, and optional mobile numbers.</p>
			<a href="/account/addresses" class="c-btn-secondary c-btn-sm mt-3 inline-flex">Manage addresses</a>
		</section>

		<section class="grid gap-6 lg:grid-cols-2">
			<div>
				<h2 class="text-lg font-bold text-ink">Sign-in methods</h2>
				<p class="mt-1 text-sm text-ink-muted">Accounts linked for passwordless sign-in.</p>
				<ul class="c-card mt-3 divide-y divide-border text-sm">
					{#each dashboard.connectedAccounts as account (account.providerId + account.accountId)}
						<li class="flex items-center justify-between gap-3 px-4 py-3">
							<div class="flex items-center gap-3">
								{#if isKnownProvider(account.providerId)}
									<SocialProviderIcon provider={account.providerId} size={20} />
									<span>{providerLabel(account.providerId)}</span>
								{:else}
									<span class="capitalize">{account.providerId}</span>
								{/if}
							</div>
							<span class="text-xs text-ink-muted">
								Linked {new Date(account.createdAt).toLocaleDateString()}
							</span>
						</li>
					{:else}
						<li class="px-4 py-3 text-ink-muted">Email one-time code only — connect a provider from sign-in.</li>
					{/each}
				</ul>
			</div>

			<div>
				<h2 class="text-lg font-bold text-ink">Security</h2>
				<p class="mt-1 text-sm text-ink-muted">Protect your account with two-factor authentication.</p>
				<div class="c-card mt-3 space-y-3 p-4 text-sm">
					<div class="flex justify-between gap-2">
						<span class="text-ink-muted">Two-factor authentication</span>
						<span class="font-medium {profile.twoFactorEnabled ? 'text-emerald-700' : 'text-ink'}">
							{profile.twoFactorEnabled ? 'Enabled' : 'Not enabled'}
						</span>
					</div>
					<div class="flex justify-between gap-2">
						<span class="text-ink-muted">Primary email</span>
						<span class="font-medium text-ink">
							{profile.email}
							{#if profile.emailVerified}
								<span class="text-xs text-emerald-700">verified</span>
							{:else}
								<a class="text-xs text-brand" href={`/verify-email?email=${encodeURIComponent(profile.email)}`}>verify</a>
							{/if}
						</span>
					</div>
					<a href="/account/security" class="c-btn-secondary c-btn-sm inline-flex w-full justify-center">
						Security settings
					</a>
				</div>
			</div>
		</section>

		<section class="c-card p-5">
			<h2 class="text-lg font-bold text-ink">Profile photo</h2>
			<p class="mt-1 text-sm text-ink-muted">
				{#if profile.image}
					Your photo is shown in the account header. Social sign-in may set this automatically.
				{:else}
					Upload a photo or link a social account on Security to use your provider profile image.
				{/if}
			</p>
			{#if avatarMessage}
				<p class="mt-2 text-sm text-ink">{avatarMessage}</p>
			{/if}
			<label class="c-btn-secondary c-btn-sm mt-4 inline-flex cursor-pointer">
				<input
					type="file"
					accept="image/*"
					class="sr-only"
					disabled={avatarBusy}
					onchange={(e) => {
						const f = (e.currentTarget as HTMLInputElement).files?.[0];
						if (f) void uploadAvatar(f);
					}}
				/>
				{avatarBusy ? 'Uploading…' : 'Upload new photo'}
			</label>
		</section>

		<section class="c-card p-5">
			<h2 class="text-lg font-bold text-ink">Profile details</h2>
			<dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
				<div>
					<dt class="text-ink-muted">Display name</dt>
					<dd class="font-medium text-ink">{profile.name}</dd>
				</div>
				<div>
					<dt class="text-ink-muted">Email</dt>
					<dd class="font-medium text-ink">{profile.email}</dd>
				</div>
				<div>
					<dt class="text-ink-muted">Role</dt>
					<dd class="font-medium text-ink capitalize">{data.role}</dd>
				</div>
				<div>
					<dt class="text-ink-muted">User ID</dt>
					<dd class="font-mono text-xs text-ink-muted">{profile.id}</dd>
				</div>
			</dl>
		</section>
	</div>
{/if}