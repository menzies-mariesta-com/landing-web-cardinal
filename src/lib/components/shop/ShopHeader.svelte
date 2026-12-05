<script lang="ts">
	import { page } from '$app/state';
	import { ChevronDown, Search, ShoppingCart, User } from '@lucide/svelte';
	import CurrencySwitcher from '#lib/components/shop/CurrencySwitcher.svelte';
	import LocaleSwitcher from '#lib/components/shop/LocaleSwitcher.svelte';
	import HoverMenu from '#lib/components/ui/HoverMenu.svelte';
	import CategoryMegaMenu from '#lib/components/shop/CategoryMegaMenu.svelte';
	import type { CategoryNavNode } from '#lib/domain/category-tree.ts';
	import { LINEAGE_NAV, lineageTooltip } from '#lib/domain/lineage.ts';
	import * as m from '#lib/paraglide/messages.js';

	let {
		cartCount = 0,
		compareCount = 0,
		user,
		isAdmin = false,
		displayCurrency = 'MMK' as 'USD' | 'MMK',
		categoryTree = [] as CategoryNavNode[]
	}: {
		cartCount?: number;
		compareCount?: number;
		user?: { name: string; email: string } | null;
		isAdmin?: boolean;
		displayCurrency?: 'USD' | 'MMK';
		categoryTree?: CategoryNavNode[];
	} = $props();

	let q = $state(page.url.searchParams.get('q') ?? '');
</script>

<header class="bg-header-sub text-white shadow" aria-label="Storefront">
	<div class="c-container flex flex-wrap items-center gap-4 py-3">
		<a href="/" class="flex shrink-0 items-center gap-2 no-underline hover:no-underline">
			<img
				src="/cardinal-logo.jpeg"
				alt="Cardinal"
				class="h-9 w-9 rounded-full object-cover ring-2 ring-brand"
				width="36"
				height="36"
			/>
			<span class="hidden text-lg font-bold text-white sm:block">Cardinal</span>
		</a>

		<form class="flex min-w-[200px] flex-1" action="/search" method="get">
			<input class="c-input flex-1 rounded-r-none border-0 py-2.5 text-ink" name="q" placeholder={m.shop_search_placeholder()} bind:value={q} />
			<button type="submit" class="c-btn-primary flex items-center gap-1.5 rounded-l-none px-4" aria-label={m.shop_search_button()}>
				<Search size={18} aria-hidden="true" />
				<span class="hidden sm:inline">{m.shop_search_button()}</span>
			</button>
		</form>

		<nav class="relative z-30 flex shrink-0 items-center gap-2 text-sm" aria-label="Account and cart">
			<LocaleSwitcher />
			<CurrencySwitcher currency={displayCurrency} />
			{#if user}
				<HoverMenu align="right">
					{#snippet trigger()}
						<button
							type="button"
							class="flex cursor-pointer items-center gap-1.5 px-2 py-1 text-white hover:text-brand-soft"
						>
							<User size={18} aria-hidden="true" />
							Hello, {user.name?.split(' ')[0] ?? 'friend'}
							<ChevronDown size={14} class="opacity-80" aria-hidden="true" />
						</button>
					{/snippet}
					{#snippet menu()}
						<div class="min-w-48 py-2">
							<a class="block px-4 py-2 text-ink no-underline hover:bg-surface-muted" href="/account">Your account</a>
							<a class="block px-4 py-2 text-ink no-underline hover:bg-surface-muted" href="/account/orders">Orders</a>
							<a class="block px-4 py-2 text-ink no-underline hover:bg-surface-muted" href="/account/wishlist">Wishlist</a>
							<a class="block px-4 py-2 text-ink no-underline hover:bg-surface-muted" href="/sell">{m.shop_pricing_seller()}</a>
							{#if isAdmin}
								<a
									class="block px-4 py-2 text-ink no-underline hover:bg-surface-muted"
									href="/admin"
									target="_blank"
									rel="noopener noreferrer"
								>
									Admin dashboard
								</a>
							{/if}
							<form method="post" action="/logout" class="border-t border-border px-4 pt-2">
								<button type="submit" class="c-btn-ghost w-full text-left text-sm">Sign out</button>
							</form>
						</div>
					{/snippet}
				</HoverMenu>
			{:else}
				<a class="flex items-center gap-2 px-2 text-white no-underline hover:text-brand-soft" href="/login">
					<User size={22} class="shrink-0" aria-hidden="true" />
					<span>
						<span class="block text-xs">Hello, sign in</span>
						<span class="font-semibold">Account</span>
					</span>
				</a>
			{/if}

			<a
				class="flex items-center gap-1.5 px-2 py-1 text-white no-underline hover:text-brand-soft"
				href="/compare"
				aria-label={compareCount > 0 ? `Compare, ${compareCount} items` : 'Compare'}
			>
				<span class="font-semibold">Compare</span>
				{#if compareCount > 0}
					<span class="rounded-full bg-brand px-1.5 text-xs font-bold text-white">{compareCount}</span>
				{/if}
			</a>
			<a
				class="relative flex items-center gap-1.5 px-2 py-1 text-white no-underline hover:text-brand-soft"
				href="/cart"
				aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : 'Cart'}
			>
				<span class="relative">
					<ShoppingCart size={22} aria-hidden="true" />
					{#if cartCount > 0}
						<span class="absolute -top-2 -right-2 rounded-full bg-brand px-1.5 text-xs font-bold text-white">{cartCount}</span>
					{/if}
				</span>
				<span class="font-semibold">Cart</span>
			</a>
		</nav>
	</div>

	<div class="border-t border-white/10 bg-header-sub">
		<div class="c-container flex items-center gap-4 py-2 text-sm text-white">
			<HoverMenu panelClass="w-[min(48rem,90vw)] max-h-[min(28rem,75vh)] overflow-y-auto py-1">
				{#snippet trigger()}
					<button
						type="button"
						class="flex shrink-0 cursor-pointer items-center gap-1 rounded-sm px-1 font-semibold hover:text-brand-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-soft"
						aria-label="All categories"
					>
						All categories
						<ChevronDown size={16} aria-hidden="true" />
					</button>
				{/snippet}
				{#snippet menu()}
					<CategoryMegaMenu tree={categoryTree} />
				{/snippet}
			</HoverMenu>

			<HoverMenu panelClass="min-w-[11rem] py-1">
				{#snippet trigger()}
					<button
						type="button"
						class="flex shrink-0 cursor-pointer items-center gap-1 rounded-sm px-1 font-semibold hover:text-brand-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-soft"
					>
						Lineage tags
						<ChevronDown size={16} aria-hidden="true" />
					</button>
				{/snippet}
				{#snippet menu()}
					<div>
						{#each LINEAGE_NAV as line (line.tag)}
							<a
								class="block px-3 py-2 text-sm text-ink no-underline hover:bg-surface-muted"
								href={`/search?lineage=${line.tag}`}
								title={lineageTooltip(line.tag)}
							>
								{line.label}
							</a>
						{/each}
					</div>
				{/snippet}
			</HoverMenu>

			<HoverMenu panelClass="min-w-[11rem] py-1">
				{#snippet trigger()}
					<button
						type="button"
						class="flex shrink-0 cursor-pointer items-center gap-1 rounded-sm px-1 font-semibold hover:text-brand-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-soft"
					>
						{m.shop_pricing()}
						<ChevronDown size={16} aria-hidden="true" />
					</button>
				{/snippet}
				{#snippet menu()}
					<div>
						<a
							class="block px-3 py-2 text-sm text-ink no-underline hover:bg-surface-muted"
							href="/pricing"
						>
							{m.shop_pricing_consumer()}
						</a>
						<a
							class="block px-3 py-2 text-sm text-ink no-underline hover:bg-surface-muted"
							href="/sell"
						>
							{m.shop_pricing_seller()}
						</a>
					</div>
				{/snippet}
			</HoverMenu>

			<div class="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto overscroll-x-contain">
				<a class="shrink-0 text-white no-underline hover:text-brand-soft" href="/returns">Returns</a>
				<a class="shrink-0 text-white no-underline hover:text-brand-soft" href="/about">About MARIESTA</a>
			</div>
		</div>
	</div>
</header>