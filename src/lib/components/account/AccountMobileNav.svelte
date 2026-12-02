<script lang="ts">
	import { page } from '$app/state';
	import { Menu } from '@lucide/svelte';

	type NavItem = {
		href: string;
		label: string;
	};

	let { items }: { items: readonly NavItem[] } = $props();

	const currentPath = $derived(page.url.pathname);

	function isActive(href: string) {
		if (href === '/account') return currentPath === '/account';
		return currentPath === href || currentPath.startsWith(`${href}/`);
	}

	let open = $state(false);
</script>

<div class="account-mobile-nav lg:hidden" data-uxa-feature="mobile-nav">
	<button
		type="button"
		class="c-btn-secondary c-btn-sm mb-4 inline-flex w-full items-center justify-between gap-2"
		aria-expanded={open}
		aria-controls="account-mobile-nav-panel"
		onclick={() => (open = !open)}
	>
		<span class="font-medium text-ink">Account sections</span>
		<Menu size={18} aria-hidden="true" />
	</button>
	{#if open}
		<nav id="account-mobile-nav-panel" aria-label="Account sections" class="c-card mb-4 divide-y divide-border text-sm">
			{#each items as item (item.href)}
				<a
					href={item.href}
					class="block px-4 py-3 no-underline {isActive(item.href)
						? 'bg-surface-muted font-medium text-ink'
						: 'text-ink-muted hover:bg-surface-muted hover:text-ink'}"
					aria-current={isActive(item.href) ? 'page' : undefined}
					onclick={() => (open = false)}
				>
					{item.label}
				</a>
			{/each}
		</nav>
	{/if}
</div>