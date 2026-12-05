<script lang="ts">
	import { onMount } from 'svelte';
	import { Volume2, VolumeX, AudioLines } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import type { HeroVariantCopy } from '#lib/domain/hero-ab.ts';
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import * as m from '#lib/paraglide/messages.js';

	const AUDIO_SESSION_KEY = 'cardinal_hero_audio';

	type AudioUiState = 'prompt' | 'unmuted' | 'muted';

	let {
		src,
		hero,
		categoryLinks,
		primaryCategorySlug,
		onCta
	}: {
		src: string;
		hero: HeroVariantCopy;
		categoryLinks: { slug: string; name: string }[];
		primaryCategorySlug: string;
		onCta: (section: string, href: string) => void;
	} = $props();

	const heroBody = $derived(hero.body?.trim() ?? '');

	let videoEl = $state<HTMLVideoElement | undefined>(undefined);
	let audioUi = $state<AudioUiState>('prompt');

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');

	const muted = $derived(audioUi !== 'unmuted');
	const muteToggleLabel = $derived(
		audioUi === 'unmuted' ? m.home_editorial_video_mute() : m.home_editorial_video_unmute()
	);

	onMount(() => {
		try {
			if (sessionStorage.getItem(AUDIO_SESSION_KEY) === '1') {
				audioUi = 'unmuted';
			}
		} catch {
			/* private mode */
		}
	});

	function resumeHeroVideo(el: HTMLVideoElement) {
		if (reducedMotion.current) return;
		if (el.paused) void el.play().catch(() => {});
	}

	$effect(() => {
		const el = videoEl;
		if (!el) return;
		el.muted = muted;
		if (reducedMotion.current) {
			el.pause();
			return;
		}

		resumeHeroVideo(el);

		const onEnded = () => resumeHeroVideo(el);
		const onVisibility = () => {
			if (document.visibilityState === 'visible') resumeHeroVideo(el);
		};

		el.addEventListener('ended', onEnded);
		document.addEventListener('visibilitychange', onVisibility);

		return () => {
			el.removeEventListener('ended', onEnded);
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});

	function hapticTap() {
		try {
			navigator.vibrate?.(12);
		} catch {
			/* unsupported */
		}
	}

	function enableSound() {
		audioUi = 'unmuted';
		hapticTap();
		try {
			sessionStorage.setItem(AUDIO_SESSION_KEY, '1');
		} catch {
			/* private mode */
		}
		const el = videoEl;
		if (!el) return;
		el.muted = false;
		void el.play().catch(() => {});
	}

	function toggleMute() {
		if (audioUi === 'prompt') {
			enableSound();
			return;
		}
		audioUi = audioUi === 'unmuted' ? 'muted' : 'unmuted';
		if (audioUi === 'muted') {
			try {
				sessionStorage.removeItem(AUDIO_SESSION_KEY);
			} catch {
				/* private mode */
			}
		} else {
			try {
				sessionStorage.setItem(AUDIO_SESSION_KEY, '1');
			} catch {
				/* private mode */
			}
			const el = videoEl;
			if (el) void el.play().catch(() => {});
		}
	}
</script>

<div
	class="home-cinema-stage relative isolate w-full px-3 py-5 sm:px-5 md:py-8"
	data-home-section="editorial-video"
>
	<InnovationUxMarkers theme="home-cinema-hero" />
	<!-- Corner accents -->
	<span class="home-cinema-corner home-cinema-corner-tl" aria-hidden="true"></span>
	<span class="home-cinema-corner home-cinema-corner-tr" aria-hidden="true"></span>
	<span class="home-cinema-corner home-cinema-corner-bl" aria-hidden="true"></span>
	<span class="home-cinema-corner home-cinema-corner-br" aria-hidden="true"></span>

	<div
		class="home-cinema-aperture relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-lg shadow-2xl ring-1 ring-brand/25"
	>
		<div
			class="relative aspect-[21/9] max-h-[min(56vw,70vh)] w-full overflow-hidden bg-ink sm:max-h-none"
		>
			<video
				bind:this={videoEl}
				class="absolute inset-0 h-full w-full object-cover object-center motion-safe:transition-transform motion-safe:duration-[2s]"
				{src}
				autoplay
				muted
				loop
				playsinline
				preload="auto"
				aria-describedby="home-editorial-video-desc"
			>
				<track kind="captions" srclang="en" label="English" src="/media/captions/home-hero-en.vtt" default />
			</video>

			<div class="home-cinema-vignette pointer-events-none absolute inset-0" aria-hidden="true"></div>
			<div class="home-cinema-scrim pointer-events-none absolute inset-0" aria-hidden="true"></div>
			<div
				class="home-cinema-grain pointer-events-none absolute inset-0 {reducedMotion.current
					? 'home-cinema-grain-static'
					: ''}"
				aria-hidden="true"
			></div>

			<p id="home-editorial-video-desc" class="sr-only">
				{m.home_editorial_video_desc()}
			</p>

			{#if audioUi === 'prompt'}
				<div class="absolute top-3 left-1/2 z-10 max-w-[calc(100%-5rem)] -translate-x-1/2 sm:top-4">
					<button
						type="button"
						class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-ink/55 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition hover:bg-ink/70 focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:outline-none"
						onclick={enableSound}
					>
						<AudioLines class="size-4 shrink-0" aria-hidden="true" />
						{m.home_editorial_video_enable_sound()}
					</button>
				</div>
			{/if}

			<div
				role="status"
				aria-live="polite"
				aria-atomic="true"
				class="sr-only"
			>
				{audioUi === 'unmuted' ? m.home_editorial_video_unmute() : m.home_editorial_video_mute()}
			</div>

			<div
				class="home-cinema-copy absolute inset-x-0 bottom-0 flex flex-col justify-end p-4 sm:p-6 md:max-w-xl md:p-8 md:[transform:perspective(900px)_rotateX(0deg)]"
			>
				<div
					class="home-cinema-card rounded-md border border-white/15 bg-ink/40 p-4 shadow-xl backdrop-blur-md sm:p-5"
				>
					<p class="text-xs font-semibold tracking-[0.2em] text-brand-soft uppercase">{hero.kicker}</p>
					<h1
						id="home-hero-title"
						class="mt-2 text-[clamp(1.5rem,4vw+0.5rem,2.5rem)] font-bold leading-[1.15] text-white"
					>
						{hero.title}
					</h1>
					{#if heroBody}
						<p class="mt-3 line-clamp-3 text-sm leading-[1.6] text-white/85 sm:text-base">{heroBody}</p>
					{/if}
					<div
						class="home-cinema-ctas mt-5 flex flex-wrap items-center gap-2 sm:static sm:mt-4 sm:gap-3"
					>
						{#each categoryLinks as cat (cat.slug)}
							<a
								href={`/c/${cat.slug}`}
								class="{cat.slug === primaryCategorySlug
									? 'c-btn-primary'
									: 'c-btn-secondary border-white/25 bg-white/10 text-white hover:bg-white/20'} min-h-11 min-w-[44px] px-4 py-2.5 shadow-md sm:px-5"
								onclick={() => onCta('hero', `/c/${cat.slug}`)}
							>
								{cat.name}
							</a>
						{/each}
					</div>
				</div>
			</div>

			<button
				type="button"
				class="absolute top-3 right-3 z-10 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-ink/60 text-white shadow-lg backdrop-blur-md transition hover:bg-ink/80 focus-visible:ring-2 focus-visible:ring-brand-soft focus-visible:outline-none sm:top-4 sm:right-4"
				aria-pressed={audioUi === 'unmuted'}
				aria-label={muteToggleLabel}
				title={muteToggleLabel}
				onclick={toggleMute}
			>
				{#if muted}
					<VolumeX class="size-5" aria-hidden="true" />
				{:else}
					<Volume2 class="size-5" aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>
</div>

<style>
	.home-cinema-stage {
		background: linear-gradient(
			135deg,
			var(--color-brand-soft, #fdf5f2) 0%,
			var(--color-surface, #ffffff) 45%,
			var(--color-surface-muted, #f7fafa) 100%
		);
	}

	.home-cinema-corner {
		position: absolute;
		width: 2.5rem;
		height: 2.5rem;
		border-color: color-mix(in srgb, var(--color-brand, #cf7157) 55%, transparent);
		pointer-events: none;
	}
	.home-cinema-corner-tl {
		top: 0.5rem;
		left: 0.5rem;
		border-top: 2px solid;
		border-left: 2px solid;
	}
	.home-cinema-corner-tr {
		top: 0.5rem;
		right: 0.5rem;
		border-top: 2px solid;
		border-right: 2px solid;
	}
	.home-cinema-corner-bl {
		bottom: 0.5rem;
		left: 0.5rem;
		border-bottom: 2px solid;
		border-left: 2px solid;
	}
	.home-cinema-corner-br {
		right: 0.5rem;
		bottom: 0.5rem;
		border-bottom: 2px solid;
		border-right: 2px solid;
	}

	.home-cinema-vignette {
		background: radial-gradient(
			ellipse 85% 75% at 50% 50%,
			transparent 35%,
			rgb(15 17 17 / 0.45) 100%
		);
	}

	.home-cinema-scrim {
		background: linear-gradient(to top, rgb(15 17 17 / 0.75) 0%, transparent 55%);
	}

	.home-cinema-grain {
		opacity: 0.035;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		mix-blend-mode: overlay;
		animation: home-cinema-grain-shift 8s steps(6) infinite;
	}

	.home-cinema-grain-static {
		animation: none;
	}

	.home-cinema-card {
		animation: home-cinema-card-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@media (max-width: 639px) {
		.home-cinema-ctas {
			position: fixed;
			left: 0;
			right: 0;
			bottom: max(0.75rem, env(safe-area-inset-bottom));
			z-index: 20;
			justify-content: center;
			padding: 0 0.75rem;
			pointer-events: none;
		}
		.home-cinema-ctas a {
			pointer-events: auto;
			flex: 1 1 auto;
			max-width: 11rem;
			justify-content: center;
		}
		.home-cinema-copy {
			padding-bottom: 5.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.home-cinema-card {
			animation: none;
		}
		.home-cinema-grain {
			animation: none;
		}
	}

	@keyframes home-cinema-card-enter {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	@keyframes home-cinema-grain-shift {
		0%,
		100% {
			transform: translate(0, 0);
		}
		20% {
			transform: translate(-2%, -1%);
		}
		40% {
			transform: translate(1%, 2%);
		}
		60% {
			transform: translate(-1%, 1%);
		}
		80% {
			transform: translate(2%, -2%);
		}
	}
</style>