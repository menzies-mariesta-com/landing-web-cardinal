<script lang="ts">
	import { enhance } from '$app/forms';
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import {
		CONTACT_TOPICS,
		type ContactTopic
	} from '#lib/domain/contact.ts';
	import { MARIESTA_SUPPORT_EMAIL, STORE_RETURN_WINDOW_DAYS } from '#lib/domain/policies.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/contact.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data, form }: PageProps = $props();

	const contactCrumbs = crumbs({ label: m.common_contact() });

	const succeeded = $derived(form?.success === true);
	const rateLimited = $derived(form?.rateLimited === true);
	const formMessage = $derived(form?.message ?? null);
	const fieldErrors = $derived(form?.fieldErrors ?? {});
	const savedFields = $derived(form?.fields ?? null);

	const defaultTopic: ContactTopic = 'other';
	let topic = $state<ContactTopic>(defaultTopic);
	let name = $state('');
	let email = $state('');
	let orderNumber = $state('');
	let message = $state('');
	let submitting = $state(false);
	let emailCopied = $state(false);

	$effect.pre(() => {
		if (savedFields) {
			topic = savedFields.topic;
			name = savedFields.name;
			email = savedFields.email;
			orderNumber = savedFields.orderNumber;
			message = savedFields.message;
		} else if (data.prefill.name || data.prefill.email) {
			name = data.prefill.name;
			email = data.prefill.email;
		}
	});

	function topicLabel(id: ContactTopic): string {
		switch (id) {
			case 'order':
				return m.contact_topic_order();
			case 'return_warranty':
				return m.contact_topic_return();
			case 'product':
				return m.contact_topic_product();
			case 'account':
				return m.contact_topic_account();
			default:
				return m.contact_topic_other();
		}
	}

	const selectedMeta = $derived(CONTACT_TOPICS.find((t) => t.id === topic)!);

	async function copySupportEmail() {
		try {
			await navigator.clipboard.writeText(MARIESTA_SUPPORT_EMAIL);
			emailCopied = true;
			setTimeout(() => {
				emailCopied = false;
			}, 2000);
		} catch {
			window.location.href = `mailto:${MARIESTA_SUPPORT_EMAIL}`;
		}
	}
</script>

<StorefrontSeoHead
	title={m.contact_seo_title()}
	description={m.contact_seo_desc()}
	path="/contact"
	jsonLd={webPageJsonLd(page.url.origin, m.contact_title(), '/contact')}
/>

<StorefrontPageShell uxsRoute="/contact" breadcrumbs={contactCrumbs}>
	<InnovationUxMarkers theme="contact-concierge" />
	<div class="border-b border-border bg-gradient-to-b from-brand-soft/35 to-transparent">
		<div class="c-container max-w-3xl py-10 md:py-14">
			<p class="text-xs font-semibold tracking-widest text-brand uppercase">{m.contact_kicker()}</p>
			<h1 class="mt-1 text-3xl font-bold text-ink md:text-4xl">{m.contact_title()}</h1>
			<p class="mt-4 text-base leading-relaxed text-ink-muted">{m.contact_hero_lead()}</p>
		</div>
	</div>

	<div class="c-container max-w-5xl py-10 md:py-12">
		<section aria-labelledby="contact-self-service">
			<h2 id="contact-self-service" class="text-lg font-bold text-ink">{m.contact_self_service_title()}</h2>
			<ul class="mt-4 grid gap-4 sm:grid-cols-3">
				<li class="c-card flex flex-col p-5">
					<h3 class="font-semibold text-ink">{m.contact_self_track_title()}</h3>
					<p class="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{m.contact_self_track_body()}</p>
					<a class="c-btn-secondary c-touch mt-4 inline-flex justify-center" href="/orders/track">
						{m.contact_self_track_title()}
					</a>
				</li>
				<li class="c-card flex flex-col p-5">
					<h3 class="font-semibold text-ink">{m.contact_self_returns_title()}</h3>
					<p class="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{m.contact_self_returns_body()}</p>
					<a class="c-btn-secondary c-touch mt-4 inline-flex justify-center" href="/returns">
						{m.common_returns()}
					</a>
				</li>
				<li class="c-card flex flex-col p-5">
					<h3 class="font-semibold text-ink">{m.contact_self_account_title()}</h3>
					<p class="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{m.contact_self_account_body()}</p>
					<a class="c-btn-secondary c-touch mt-4 inline-flex justify-center" href="/account/orders">
						{m.contact_self_account_title()}
					</a>
				</li>
			</ul>
		</section>

		{#if succeeded}
			<div
				class="c-card mt-10 border-brand/30 p-6 md:p-8"
				role="status"
				aria-live="polite"
				aria-atomic="true"
			>
				<h2 class="text-xl font-bold text-ink">{m.contact_success_title()}</h2>
				<p class="mt-2 text-sm leading-relaxed text-ink-muted">{m.contact_success_body()}</p>
				<div class="mt-6 flex flex-wrap gap-3">
					<a class="c-btn-primary c-touch min-h-11 px-5" href="/orders/track">{m.contact_self_track_title()}</a>
					<a class="c-btn-secondary c-touch min-h-11 px-5" href="/returns">{m.common_returns()}</a>
				</div>
			</div>
		{:else}
			<div class="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
				<section class="c-card p-6 md:p-8" aria-labelledby="contact-form-title">
					<h2 id="contact-form-title" class="text-lg font-bold text-ink">{m.contact_form_title()}</h2>

					{#if formMessage}
						<p class="mt-4 text-sm text-red-600" role="alert">{formMessage}</p>
					{/if}

					<form
						class="mt-6 space-y-5"
						method="POST"
						action="?/submit"
						use:enhance={() => {
							submitting = true;
							return async ({ update }) => {
								submitting = false;
								await update();
							};
						}}
					>
						<div hidden>
							<label>
								Company
								<input tabindex="-1" autocomplete="off" name="company" />
							</label>
						</div>

						<fieldset>
							<legend class="text-xs font-medium text-ink-muted">{m.contact_topic_label()}</legend>
							<div class="mt-2 grid gap-2 sm:grid-cols-2">
								{#each CONTACT_TOPICS as item (item.id)}
									<label
										class="flex cursor-pointer items-start gap-2 rounded-lg border border-border p-3 has-checked:border-brand has-checked:bg-brand-soft/20"
									>
										<input
											type="radio"
											name="topic"
											value={item.id}
											bind:group={topic}
											class="mt-0.5"
											required
										/>
										<span class="text-sm text-ink">{topicLabel(item.id)}</span>
									</label>
								{/each}
							</div>
							{#if fieldErrors.topic}
								<p class="mt-1 text-xs text-red-600" role="alert">{fieldErrors.topic}</p>
							{/if}
						</fieldset>

						<div class="grid gap-4 sm:grid-cols-2">
							<div>
								<label class="block text-xs font-medium text-ink-muted" for="contact-name">
									{m.contact_name()}
								</label>
								<input
									id="contact-name"
									class="c-input mt-1"
									name="name"
									autocomplete="name"
									required
									bind:value={name}
									aria-invalid={fieldErrors.name ? 'true' : undefined}
									aria-describedby={fieldErrors.name ? 'contact-name-err' : undefined}
								/>
								{#if fieldErrors.name}
									<p id="contact-name-err" class="mt-1 text-xs text-red-600" role="alert">{fieldErrors.name}</p>
								{/if}
							</div>
							<div>
								<label class="block text-xs font-medium text-ink-muted" for="contact-email">
									{m.checkout_email()}
								</label>
								<input
									id="contact-email"
									class="c-input mt-1"
									name="email"
									type="email"
									autocomplete="email"
									required
									bind:value={email}
									aria-invalid={fieldErrors.email ? 'true' : undefined}
									aria-describedby={fieldErrors.email ? 'contact-email-err' : undefined}
								/>
								{#if fieldErrors.email}
									<p id="contact-email-err" class="mt-1 text-xs text-red-600" role="alert">{fieldErrors.email}</p>
								{/if}
							</div>
						</div>

						<div>
							<label class="block text-xs font-medium text-ink-muted" for="contact-order">
								{m.contact_order_number()}
								{#if selectedMeta.orderNumber === 'recommended'}
									<span class="font-normal text-ink-muted"> ({m.contact_order_hint()})</span>
								{/if}
							</label>
							<input
								id="contact-order"
								class="c-input mt-1 font-mono"
								name="orderNumber"
								autocomplete="off"
								placeholder="CDL-…"
								bind:value={orderNumber}
								aria-invalid={fieldErrors.orderNumber ? 'true' : undefined}
								aria-describedby="contact-order-hint"
							/>
							<p id="contact-order-hint" class="mt-1 text-xs text-ink-muted">{m.contact_order_hint()}</p>
							{#if fieldErrors.orderNumber}
								<p class="mt-1 text-xs text-red-600" role="alert">{fieldErrors.orderNumber}</p>
							{/if}
						</div>

						<div>
							<label class="block text-xs font-medium text-ink-muted" for="contact-message">
								{m.contact_message()}
							</label>
							<textarea
								id="contact-message"
								class="c-input mt-1 min-h-32"
								name="message"
								required
								bind:value={message}
								aria-invalid={fieldErrors.message ? 'true' : undefined}
								aria-describedby={fieldErrors.message ? 'contact-message-err' : undefined}
							></textarea>
							{#if fieldErrors.message}
								<p id="contact-message-err" class="mt-1 text-xs text-red-600" role="alert">{fieldErrors.message}</p>
							{/if}
						</div>

						<button
							type="submit"
							class="c-btn-primary c-touch w-full"
							disabled={submitting || rateLimited}
						>
							{submitting ? m.contact_sending() : m.contact_send()}
						</button>
					</form>
				</section>

				<aside class="space-y-4" aria-labelledby="contact-sidebar">
					<div class="c-card p-5" data-uxs-feature="trust-signals">
						<h2 id="contact-sidebar" class="text-sm font-semibold text-ink">{m.contact_sidebar_email()}</h2>
						<p class="mt-2 font-mono text-sm text-brand">
							<a href={`mailto:${MARIESTA_SUPPORT_EMAIL}`}>{MARIESTA_SUPPORT_EMAIL}</a>
						</p>
						<p class="mt-2 text-xs text-ink-muted">{m.contact_response_time()}</p>
						<button type="button" class="c-btn-secondary c-touch mt-4 w-full" onclick={copySupportEmail}>
							{emailCopied ? m.contact_copy_done() : m.contact_copy_email()}
						</button>
						<p class="mt-3 text-xs text-ink-muted">{m.contact_mailto_hint()}</p>
					</div>

					<div class="c-card p-5">
						<h3 class="text-sm font-semibold text-ink">{m.contact_trust_title()}</h3>
						<ul class="mt-3 space-y-2 text-sm text-ink-muted">
							<li>{m.contact_trust_returns({ days: STORE_RETURN_WINDOW_DAYS })}</li>
							<li>{m.contact_trust_protection()}</li>
						</ul>
						<a class="mt-4 inline-block text-sm text-brand" href="/returns">{m.contact_returns_link()}</a>
					</div>
				</aside>
			</div>
		{/if}
	</div>
</StorefrontPageShell>