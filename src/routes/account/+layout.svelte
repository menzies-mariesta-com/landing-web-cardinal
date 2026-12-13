<script lang="ts">
	import { page } from '$app/state';
	import {
		LayoutDashboard,
		MapPin,
		Package,
		Shield,
		Bell,
		Heart,
		Sparkles,
		Settings2,
		Store,
		Scale
	} from '@lucide/svelte';
	import AccountMobileNav from '#lib/components/account/AccountMobileNav.svelte';
	import AccountUxShell from '#lib/components/account/AccountUxShell.svelte';
	import SessionExpiryNotice from '#lib/components/account/SessionExpiryNotice.svelte';
	import TransactionalEmailPrefs from '#lib/components/account/TransactionalEmailPrefs.svelte';
	import {
		accountUxImplementedForPath,
		accountUxRouteLabel
	} from '#lib/account/ux-route-registry.ts';
	import { a11yRouteLabel } from '#lib/a11y/a11y-route-registry.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const nav = $derived(
		[
			{ href: '/account', label: 'Overview', icon: LayoutDashboard },
			{ href: '/account/orders', label: 'Orders', icon: Package },
			{ href: '/account/addresses', label: 'Addresses', icon: MapPin },
			{ href: '/account/wishlist', label: 'Wish list', icon: Heart },
			{ href: '/account/membership', label: 'Membership', icon: Sparkles },
			{
				href: '/account/notifications',
				label: data.unreadNotifications ? `Notifications (${data.unreadNotifications})` : 'Notifications',
				icon: Bell
			},
			{ href: '/account/security', label: 'Security & 2FA', icon: Shield },
			{ href: '/account/partnership', label: 'Seller application', icon: Store },
			{ href: '/account/disputes', label: 'Disputes', icon: Scale },
			...(data.sellerOrganization
				? [
						{
							href: '/seller',
							label: 'Seller dashboard',
							icon: Store,
							highlight: true as const,
							external: true as const
						}
					]
				: []),
			...(data.isAdmin
				? [
						{
							href: '/admin',
							label: 'Admin dashboard',
							icon: Settings2,
							highlight: true as const,
							external: true as const
						}
					]
				: [])
		] as const
	);

	const mobileNavItems = $derived(nav.map(({ href, label }) => ({ href, label })));

	const uxaRoute = $derived(accountUxRouteLabel(page.url.pathname));
	const a11yRoute = $derived(a11yRouteLabel(page.url.pathname));
	const uxaImplemented = $derived(accountUxImplementedForPath(page.url.pathname));

	function isActive(href: string) {
		if (href === '/account') return page.url.pathname === '/account';
		return page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
	}
</script>

{#if !data.profile.emailVerified}
	<div class="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
		Your email is not verified.
		<a class="font-medium text-brand underline" href={`/verify-email?email=${encodeURIComponent(data.profile.email)}`}>
			Verify now
		</a>
	</div>
{/if}

<div class="border-b border-border bg-surface">
	<div class="c-container py-6">
		<div class="flex flex-wrap items-start justify-between gap-4">
			<div class="flex items-center gap-4">
				{#if data.profile.image}
					<img
						src={data.profile.image}
						alt=""
						class="h-16 w-16 rounded-full object-cover ring-2 ring-border"
						width="64"
						height="64"
					/>
				{:else}
					<div
						class="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-xl font-bold text-brand"
						aria-hidden="true"
					>
						{data.profile.name?.charAt(0)?.toUpperCase() ?? '?'}
					</div>
				{/if}
				<div>
					<h1 class="text-xl font-bold text-ink sm:text-2xl">{data.profile.name}</h1>
					<p class="text-sm text-ink-muted">{data.profile.email}</p>
					<div class="mt-1 flex flex-wrap gap-2">
						<span class="c-badge capitalize">{data.role}</span>
						{#if data.profile.emailVerified}
							<span class="c-badge border-emerald-200 bg-emerald-50 text-emerald-800">Email verified</span>
						{/if}
						{#if data.profile.twoFactorEnabled}
							<span class="c-badge border-amber-200 bg-amber-50 text-amber-900">2FA on</span>
						{/if}
					</div>
				</div>
			</div>
			<a href="/" class="c-btn-secondary c-btn-sm inline-flex items-center gap-2">
				<Store size={16} aria-hidden="true" />
				Continue shopping
			</a>
		</div>
	</div>
</div>

<div class="c-container py-8">
	<AccountMobileNav items={mobileNavItems} />
	<div class="flex flex-col gap-8 lg:flex-row">
		<nav
			aria-label="Account"
			class="hidden lg:block lg:w-56 lg:shrink-0"
			data-uxa-feature="nav-clarity"
		>
			<p class="mb-2 px-1 text-xs font-medium tracking-wide text-ink-muted uppercase">Your account</p>
			<ul class="c-card divide-y divide-border text-sm lg:sticky lg:top-4">
				{#each nav as item (item.href)}
					<li>
						<a
							href={item.href}
							target={'external' in item && item.external ? '_blank' : undefined}
							rel={'external' in item && item.external ? 'noopener noreferrer' : undefined}
							class="flex items-center gap-2 px-4 py-3 no-underline transition
								{'highlight' in item && item.highlight
								? 'font-semibold text-brand hover:bg-brand-soft'
								: isActive(item.href)
									? 'bg-surface-muted font-medium text-ink'
									: 'text-ink-muted hover:bg-surface-muted hover:text-ink'}"
							aria-current={isActive(item.href) ? 'page' : undefined}
						>
							<item.icon size={18} aria-hidden="true" />
							{item.label}
						</a>
					</li>
				{/each}
				<li>
					<form method="post" action="/logout" class="px-2 py-2">
						<button type="submit" class="c-btn-ghost w-full justify-start px-2 text-sm text-ink-muted">
							Sign out
						</button>
					</form>
				</li>
			</ul>
			<div class="mt-4 hidden lg:block" data-uxa-feature="print-friendly">
				<p class="px-1 text-xs text-ink-muted">Print-friendly account pages. Use your browser print dialog.</p>
			</div>
			<div class="mt-4 hidden lg:block">
				<TransactionalEmailPrefs
					orderEmails={data.emailPrefs.orderEmails}
					securityEmails={data.emailPrefs.securityEmails}
					action="/account?/saveEmailPrefs"
				/>
			</div>
		</nav>
		<div class="min-w-0 flex-1">
			<div class="mb-4 lg:hidden">
				<TransactionalEmailPrefs
					orderEmails={data.emailPrefs.orderEmails}
					securityEmails={data.emailPrefs.securityEmails}
					action="/account?/saveEmailPrefs"
				/>
			</div>
			<SessionExpiryNotice expiresAt={data.sessionExpiresAt} />
			<AccountUxShell route={uxaRoute} a11yRoute={a11yRoute} implemented={uxaImplemented}>
				{@render children()}
			</AccountUxShell>
		</div>
	</div>
</div>