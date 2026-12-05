<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import SellerKeyboardHelp from '#lib/components/seller/SellerKeyboardHelp.svelte';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
	let keyboardOpen = $state(false);
	let gotoPending = $state(false);

	const shopQuery = $derived(
		data.organization.slug ? `?shop=${encodeURIComponent(data.organization.slug)}` : ''
	);

	function hrefWithShop(path: string) {
		return `${path}${shopQuery}`;
	}

	const nav = [
		{ href: '/seller', label: 'Dashboard' },
		{ href: '/seller/products', label: 'Products' },
		{ href: '/seller/orders', label: 'Orders' },
		{ href: '/seller/payouts', label: 'Payouts' },
		{ href: '/seller/disputes', label: 'Disputes' },
		{ href: '/seller/team', label: 'Team' },
		{ href: '/seller/settings', label: 'Shop settings' }
	] as const;

	function active(href: string) {
		if (href === '/seller') return page.url.pathname === '/seller';
		return page.url.pathname.startsWith(href);
	}
</script>

<div class="flex min-h-dvh min-w-0 bg-surface-muted">
	<aside class="w-56 shrink-0 border-r border-border bg-surface p-4">
		<p class="text-sm font-bold text-brand">{data.organization.displayName}</p>
		<p class="text-xs text-ink-muted">Seller dashboard</p>
		<nav class="mt-6 space-y-1 text-sm">
			{#each nav as link (link.href)}
				{#if data.allowedNav.includes(link.href)}
					<a
						href={hrefWithShop(link.href)}
						class="block rounded-sm px-3 py-2 no-underline {active(link.href)
							? 'bg-brand-soft font-medium text-brand'
							: 'text-ink-muted hover:bg-surface-muted hover:text-ink'}"
					>
						{link.label}
					</a>
				{/if}
			{/each}
		</nav>
		<a class="c-btn-secondary c-btn-sm mt-8 inline-flex w-full justify-center" href="/">View storefront</a>
	</aside>
	<main class="min-w-0 flex-1 p-4 pb-24 sm:p-6 sm:pb-6">{@render children()}</main>
</div>

<SellerKeyboardHelp bind:open={keyboardOpen} />

<svelte:window
	onkeydown={(e) => {
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
		if (e.key === 'g') {
			gotoPending = true;
			return;
		}
		if (!gotoPending) return;
		gotoPending = false;
		const map: Record<string, string> = {
			d: '/seller',
			p: '/seller/products',
			o: '/seller/orders',
			y: '/seller/payouts'
		};
		const dest = map[e.key];
		if (dest) void goto(hrefWithShop(dest));
	}}
/>