<script lang="ts">
	import type { StoreSocialProvider } from '#lib/server/auth/social-providers.ts';
	import { socialProviderIcon } from './social-provider-icons.ts';

	let {
		provider,
		size = 22
	}: {
		provider: StoreSocialProvider;
		size?: number;
	} = $props();

	const icon = $derived(socialProviderIcon(provider));
</script>

<svg
	class="block shrink-0"
	role="img"
	viewBox="0 0 24 24"
	width={size}
	height={size}
	xmlns="http://www.w3.org/2000/svg"
	aria-hidden="true"
>
	<title>{icon.title}</title>
	<path d={icon.path} fill="#{icon.hex}" />
</svg>