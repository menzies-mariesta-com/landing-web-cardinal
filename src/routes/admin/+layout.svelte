<script lang="ts">
	import { page } from '$app/state';
	import { ExternalLink } from '@lucide/svelte';
	import {
		adminNavActive,
		adminNavLinks,
		adminPageMeta,
		adminShellHeaderClass,
		catalogOversightPath
	} from '#lib/admin/page-meta.ts';
	import {
		adminUxImplementedForPath,
		adminUxRouteLabel
	} from '#lib/admin/ux-route-registry.ts';
	import { a11yRouteLabel } from '#lib/a11y/a11y-route-registry.ts';
	import AdminAuditTrailLink from '#lib/components/admin/AdminAuditTrailLink.svelte';
	import AdminDateTime from '#lib/components/admin/AdminDateTime.svelte';
	import AdminKeyboardShortcuts from '#lib/components/admin/AdminKeyboardShortcuts.svelte';
	import AdminUxRouteMarkers from '#lib/components/admin/AdminUxRouteMarkers.svelte';
	import AdminUxShell from '#lib/components/admin/AdminUxShell.svelte';
	import type { LayoutProps } from './$types';
	import { panelJob } from '#lib/domain/admin-permissions.ts';

	let { data, children }: LayoutProps = $props();

	const admRoute = $derived(adminUxRouteLabel(page.url.pathname));
	const a11yRoute = $derived(a11yRouteLabel(page.url.pathname));
	const admImplemented = $derived(adminUxImplementedForPath(page.url.pathname));
	const localeSampleAt = new Date();

	const job = $derived(panelJob(data.adminPermissions));
	const navLinks = $derived(
		adminNavLinks.filter((link) => data.allowedNav.includes(link.href))
	);

	const meta = $derived.by(() => {
		const base = adminPageMeta(page.url.pathname);
		const order = (page.data as { detail?: { order?: { orderNumber: string } } }).detail?.order;
		if (order && /^\/admin\/orders\/\d+$/.test(page.url.pathname)) {
			return {
				title: `Order ${order.orderNumber}`,
				description: base.description
			};
		}
		if (page.url.pathname === '/admin' && job === 'seller') {
			return {
				title: 'Dashboard',
				description: 'You change products, stock, and orders. Admins manage sellers and can only look.'
			};
		}
		return base;
	});
</script>

<div class="flex min-h-dvh min-w-0 overflow-x-clip bg-surface-muted">
	<aside class="sticky top-0 flex h-dvh w-56 shrink-0 flex-col border-r border-border bg-surface shadow-sm">
		<div class={adminShellHeaderClass}>
			<img
				src="/cardinal-logo.jpeg"
				alt=""
				class="h-8 w-8 rounded-full object-cover ring-2 ring-brand"
				width="32"
				height="32"
			/>
			<p class="text-sm font-bold text-brand">{job === 'seller' ? 'Seller' : 'Admin'}</p>
		</div>

		<nav class="flex-1 overflow-y-auto p-3" aria-label="Admin">
			<ul class="space-y-0.5 text-sm">
				{#each navLinks as link (link.href)}
					<li>
						<a
							href={link.href}
							class="block rounded-sm px-3 py-2 no-underline transition
								{adminNavActive(page.url.pathname, link.href)
								? 'bg-brand-soft font-medium text-brand'
								: 'text-ink-muted hover:bg-surface-muted hover:text-ink'}"
							aria-current={adminNavActive(page.url.pathname, link.href) ? 'page' : undefined}
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="shrink-0 border-t border-border p-3">
			<a
				href="/"
				target="_blank"
				rel="noopener noreferrer"
				class="c-btn-secondary c-btn-sm inline-flex w-full items-center justify-center gap-1.5"
			>
				<ExternalLink size={14} aria-hidden="true" />
				View storefront
			</a>
		</div>
	</aside>

	<div class="flex min-w-0 flex-1 flex-col">
		<header class="{adminShellHeaderClass} sticky top-0 z-10 px-6">
			<h1 class="text-sm font-bold text-ink">{meta.title}</h1>
		</header>

		<main class="min-w-0 flex-1 overflow-x-clip p-6 text-ink">
			<AdminUxRouteMarkers />
			<div class="mb-4 flex flex-wrap items-center justify-between gap-2">
				<AdminAuditTrailLink />
				<div class="flex flex-wrap items-center gap-3">
					<AdminKeyboardShortcuts />
					<span class="hidden text-xs text-ink-muted sm:inline">
						Times in your locale —
						<AdminDateTime value={localeSampleAt} />
					</span>
				</div>
			</div>
			{#if meta.description}
				<p class="mb-6 max-w-3xl text-sm text-ink-muted">{meta.description}</p>
			{/if}
			{#if job === 'admin' && catalogOversightPath(page.url.pathname)}
				<p class="mb-6 text-sm text-ink-muted">View only. Sellers change products, stock, and orders.</p>
			{/if}
			<AdminUxShell route={admRoute} a11yRoute={a11yRoute} implemented={admImplemented}>
				{@render children()}
			</AdminUxShell>
		</main>
	</div>
</div>