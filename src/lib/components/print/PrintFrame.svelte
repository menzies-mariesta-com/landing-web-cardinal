<script lang="ts">
	import { PRINT_PROFILES, type PrintDocumentDef, type PrintProfileId } from '#lib/print/registry.ts';
	import { Printer, ArrowLeft } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		doc: PrintDocumentDef;
		profileId: PrintProfileId;
		backHref?: string;
		title?: string;
		children: Snippet;
	}

	let { doc, profileId, backHref, title, children }: Props = $props();

	const profile = $derived(PRINT_PROFILES[profileId]);
	const heading = $derived(title ?? doc.title);

	function setBodyClass(id: PrintProfileId) {
		const cls = PRINT_PROFILES[id].bodyClass;
		document.body.classList.remove(
			'print-a4',
			'print-thermal-80',
			'print-label-4x6',
			'print-label-2x1'
		);
		document.body.classList.add(cls);
	}

	$effect(() => {
		setBodyClass(profileId);
		return () => {
			document.body.classList.remove(profile.bodyClass);
		};
	});

	function onProfileChange(e: Event) {
		const sel = e.currentTarget as HTMLSelectElement;
		const url = new URL(window.location.href);
		url.searchParams.set('profile', sel.value);
		window.location.href = url.toString();
	}

	function printNow() {
		window.print();
	}
</script>

<div class="print-frame" data-profile={profileId}>
	<header class="print-toolbar no-print">
		<div class="toolbar-inner">
			{#if backHref}
				<a class="c-btn-ghost c-btn-sm inline-flex gap-1" href={backHref}>
					<ArrowLeft size={14} aria-hidden="true" />
					Back
				</a>
			{/if}
			<h1 class="toolbar-title">{heading}</h1>
			<div class="toolbar-actions">
				<label class="text-xs text-ink-muted">
					Printer profile
					<select class="c-select mt-1 !w-auto !py-1 text-xs" value={profileId} onchange={onProfileChange}>
						{#each doc.allowedProfiles as pid (pid)}
							<option value={pid}>{PRINT_PROFILES[pid].label}</option>
						{/each}
					</select>
				</label>
				<span class="profile-hint text-xs text-ink-muted">{profile.hint}</span>
				<button class="c-btn-primary c-btn-sm inline-flex gap-1" type="button" onclick={printNow}>
					<Printer size={14} aria-hidden="true" />
					Print
				</button>
			</div>
		</div>
	</header>

	<article class="print-surface" data-profile={profileId}>
		{@render children()}
	</article>
</div>

<style>
	.print-toolbar {
		position: sticky;
		top: 0;
		z-index: 20;
		border-bottom: 1px solid var(--color-border, #d5d9d9);
		background: var(--color-surface, #fff);
		padding: 0.75rem 1rem;
	}
	.toolbar-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1rem;
		max-width: 900px;
		margin: 0 auto;
	}
	.toolbar-title {
		flex: 1;
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--color-ink, #0f1111);
	}
	.toolbar-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.5rem 0.75rem;
	}
	.profile-hint {
		max-width: 12rem;
	}
	.print-surface {
		max-width: 900px;
		margin: 0 auto;
		padding: 1.25rem;
		background: #fff;
		color: #0f1111;
		font-size: 0.875rem;
		line-height: 1.4;
	}
	.print-surface[data-profile='thermal-80'] {
		max-width: 72mm;
		font-size: 0.75rem;
	}
	.print-surface[data-profile='label-4x6'] {
		max-width: 4in;
		min-height: 6in;
		padding: 0.2in;
	}
	.print-surface[data-profile='label-2x1'] {
		max-width: 2in;
		padding: 0.1in;
		font-size: 0.6rem;
	}

	@media print {
		.no-print {
			display: none !important;
		}
		.print-frame {
			background: #fff;
		}
		.print-surface {
			max-width: none;
			margin: 0;
			padding: 0;
			box-shadow: none;
		}
	}
</style>