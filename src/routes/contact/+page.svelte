<script lang="ts">
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { webPageJsonLd } from '#lib/perf/storefront-seo.ts';
	import { page } from '$app/state';
	import { MARIESTA_SUPPORT_EMAIL } from '#lib/domain/policies.ts';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { validateEmail, validateMessage, validateRequired } from '#lib/storefront/form-validation.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/contact.ts';
	import * as m from '#lib/paraglide/messages.js';

	void I18N_STOREFRONT_ROUTE;

	const contactCrumbs = crumbs({ label: m.common_contact() });

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let sent = $state(false);
	let errors = $state<{ name?: string; email?: string; message?: string }>({});

	function submitContact(e: SubmitEvent) {
		e.preventDefault();
		const nameErr = validateRequired(name, m.contact_name());
		const emailErr = validateEmail(email);
		const messageErr = validateMessage(message);
		errors = {
			name: nameErr?.message,
			email: emailErr?.message,
			message: messageErr?.message
		};
		if (nameErr || emailErr || messageErr) return;
		const subject = encodeURIComponent(`Cardinal support — ${name.trim()}`);
		const body = encodeURIComponent(`From: ${name.trim()} <${email.trim()}>\n\n${message.trim()}`);
		window.location.href = `mailto:${MARIESTA_SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
		sent = true;
	}
</script>

<StorefrontSeoHead
	title={m.contact_seo_title()}
	description={m.contact_seo_desc()}
	path="/contact"
	jsonLd={webPageJsonLd(page.url.origin, m.contact_title(), '/contact')}
/>

<StorefrontPageShell uxsRoute="/contact" breadcrumbs={contactCrumbs}>
	<div class="c-container max-w-lg py-8">
		<h1 class="text-2xl font-bold text-ink">{m.contact_title()}</h1>
		<p class="mt-4 text-ink-muted">
			<a href={`mailto:${MARIESTA_SUPPORT_EMAIL}`} class="text-brand underline">{MARIESTA_SUPPORT_EMAIL}</a>
			— {m.contact_lead()}
		</p>

		{#if sent}
			<p class="c-card mt-6 p-4 text-sm text-ink" role="status">{m.contact_draft_ready()}</p>
		{/if}

		<form class="c-card mt-8 space-y-4 p-6" novalidate onsubmit={submitContact}>
			<label class="block text-xs font-medium text-ink-muted">
				{m.contact_name()}
				<input
					id="contact-name"
					class="c-input mt-1"
					name="name"
					autocomplete="name"
					bind:value={name}
					aria-invalid={errors.name ? 'true' : undefined}
					aria-describedby={errors.name ? 'contact-name-err' : undefined}
				/>
			</label>
			{#if errors.name}<p id="contact-name-err" class="text-xs text-red-600" role="alert">{errors.name}</p>{/if}

			<label class="block text-xs font-medium text-ink-muted">
				{m.checkout_email()}
				<input
					id="contact-email"
					class="c-input mt-1"
					name="email"
					type="email"
					autocomplete="email"
					bind:value={email}
					aria-invalid={errors.email ? 'true' : undefined}
					aria-describedby={errors.email ? 'contact-email-err' : undefined}
				/>
			</label>
			{#if errors.email}<p id="contact-email-err" class="text-xs text-red-600" role="alert">{errors.email}</p>{/if}

			<label class="block text-xs font-medium text-ink-muted">
				{m.contact_message()}
				<textarea
					id="contact-message"
					class="c-input mt-1 min-h-28"
					name="message"
					bind:value={message}
					aria-invalid={errors.message ? 'true' : undefined}
					aria-describedby={errors.message ? 'contact-message-err' : undefined}
				></textarea>
			</label>
			{#if errors.message}<p id="contact-message-err" class="text-xs text-red-600" role="alert">{errors.message}</p>{/if}

			<button type="submit" class="c-btn-primary c-touch w-full">{m.contact_send()}</button>
			<a href="/returns" class="c-btn-secondary c-touch block w-full text-center">{m.contact_returns_link()}</a>
		</form>
	</div>
</StorefrontPageShell>