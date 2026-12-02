<script lang="ts">
	import { getLocale, locales, setLocale, type Locale } from '#lib/paraglide/runtime.js';
	import * as m from '#lib/paraglide/messages.js';

	const current = $derived(getLocale());

	function label(locale: Locale): string {
		if (locale === 'my') return m.locale_my();
		return m.locale_en();
	}

	function pick(locale: Locale) {
		if (locale !== current) setLocale(locale);
	}
</script>

<div class="flex items-center gap-1 text-xs" data-i18n-feature="paraglide" role="group" aria-label="Language">
	{#each locales as locale (locale)}
		<button
			type="button"
			class="rounded-sm px-2 py-1 font-semibold {locale === current
				? 'bg-brand text-white'
				: 'text-white/90 hover:bg-white/10'}"
			aria-pressed={locale === current}
			onclick={() => pick(locale)}
		>
			{label(locale)}
		</button>
	{/each}
</div>