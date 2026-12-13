<script lang="ts">
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import InnovationUxMarkers from '#lib/components/shop/InnovationUxMarkers.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import StorefrontImage from '#lib/components/shop/StorefrontImage.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import ProductPdpGallery from '#lib/components/shop/pdp/ProductPdpGallery.svelte';
	import ProductPdpBuyBox from '#lib/components/shop/pdp/ProductPdpBuyBox.svelte';
	import ProductPdpHighlights from '#lib/components/shop/pdp/ProductPdpHighlights.svelte';
	import ProductPdpSpecSections from '#lib/components/shop/pdp/ProductPdpSpecSections.svelte';
	import ProductPdpDescription from '#lib/components/shop/pdp/ProductPdpDescription.svelte';
	import ProductPdpBoxContents from '#lib/components/shop/pdp/ProductPdpBoxContents.svelte';
	import ProductPdpReviewsSummary from '#lib/components/shop/pdp/ProductPdpReviewsSummary.svelte';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { LINEAGE_TAG_LABELS, lineageTooltip } from '#lib/domain/lineage.ts';
	import type { LineageTag } from '#lib/domain/enums.ts';
	import { page } from '$app/state';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/product.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data, form }: PageProps = $props();

	let reviewImageKeys = $state<string[]>([]);
	let reviewUploadBusy = $state(false);
	let helpfulBusy = $state<number | null>(null);
	let localHelpful = $state<Record<number, number>>({});
	let selectedVariantId = $state(0);
	let cartQty = $state(1);

	const starFilters = [null, 5, 4, 3, 2, 1] as const;

	async function presignReviewImages(files: FileList | null) {
		if (!files?.length) return;
		reviewUploadBusy = true;
		try {
			for (const file of Array.from(files).slice(0, 5 - reviewImageKeys.length)) {
				const body = new FormData();
				body.set('file', file);
				body.set('productId', String(data.product.id));
				const res = await fetch('/api/reviews/blob', {
					method: 'POST',
					credentials: 'same-origin',
					body
				});
				if (!res.ok) continue;
				const { key } = (await res.json()) as { key: string };
				reviewImageKeys = [...reviewImageKeys, key];
			}
		} finally {
			reviewUploadBusy = false;
		}
	}

	async function markHelpful(reviewId: number) {
		if (helpfulBusy) return;
		helpfulBusy = reviewId;
		try {
			const res = await fetch(`/api/reviews/${reviewId}/helpful`, { method: 'POST', credentials: 'same-origin' });
			if (res.ok) {
				const { helpfulCount } = (await res.json()) as { helpfulCount: number };
				localHelpful = { ...localHelpful, [reviewId]: helpfulCount };
			}
		} finally {
			helpfulBusy = null;
		}
	}

	function helpfulCount(reviewId: number, base: number) {
		return localHelpful[reviewId] ?? base;
	}

	function starFilterHref(stars: number | null) {
		const u = new URL(page.url.href);
		if (stars === null) u.searchParams.delete('stars');
		else u.searchParams.set('stars', String(stars));
		return `${u.pathname}${u.search}#reviews`;
	}

	const selectedVariant = $derived(
		data.variants.find((v) => v.id === selectedVariantId) ?? data.variants[0]
	);
	const lineage = $derived(data.product.lineageTag as LineageTag);
	const lineageLabel = $derived(LINEAGE_TAG_LABELS[lineage]);
	const lineageTitle = $derived(lineageTooltip(lineage));

	const productCrumbs = $derived(
		crumbs(
			{ label: m.common_shop(), href: '/search' },
			...(data.categories[0]
				? [{ label: data.categories[0].name, href: `/c/${data.categories[0].slug}` }]
				: []),
			{ label: data.product.title }
		)
	);

	const specExtraRows = $derived.by(() => {
		const rows: { label: string; value: string }[] = [];
		if (selectedVariant?.sku) rows.push({ label: 'SKU', value: selectedVariant.sku });
		if (data.product.brand) rows.push({ label: 'Brand', value: data.product.brand });
		if (selectedVariant?.weightGrams && selectedVariant.weightGrams > 0) {
			rows.push({ label: 'Item weight', value: `${selectedVariant.weightGrams} g` });
		}
		return rows;
	});
</script>

<StorefrontSeoHead
	title={`${data.product.title}${m.common_brand_suffix()}`}
	description={data.product.description?.slice(0, 160) ?? m.product_shop_at({ title: data.product.title })}
	path={`/p/${data.product.slug}`}
	ogImage={data.coverUrl ?? data.profileUrl ?? undefined}
	jsonLd={data.jsonLd}
/>

<StorefrontPageShell uxsRoute="/p/[slug]" breadcrumbs={productCrumbs}>
	<InnovationUxMarkers theme="pdp-editorial-blocks" />
{#if data.draftPreview}
	<div class="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
		{m.product_draft_preview()}
	</div>
{/if}

<div class="c-container py-6 lg:py-8">
	<div class="grid gap-6 lg:grid-cols-[minmax(0,42%)_minmax(0,1fr)_minmax(260px,22rem)] lg:gap-8">
		<div class="min-w-0">
			<ProductPdpGallery slides={data.mediaSlides} title={data.product.title} />
		</div>

		<div class="min-w-0 space-y-4">
			{#if data.product.brand}
				<a class="text-sm text-brand no-underline hover:underline" href={`/search?q=${encodeURIComponent(data.product.brand)}`}>
					{m.product_brand_visit({ brand: data.product.brand })}
				</a>
			{/if}
			<div class="flex items-start gap-3">
				{#if data.profileUrl}
					<StorefrontImage
						src={data.profileUrl}
						alt={m.product_seller_alt({ title: data.product.title })}
						class="h-10 w-10 shrink-0 rounded-full border border-border object-cover"
						width={40}
						height={40}
					/>
				{/if}
				<h1 class="text-xl font-normal leading-snug text-ink lg:text-2xl">{data.product.title}</h1>
			</div>
			{#if data.organization}
				<p class="text-sm text-ink-muted">
					Sold by
					<a class="font-medium text-brand no-underline" href="/s/{data.organization.slug}"
						>{data.organization.displayName}</a
					>
				</p>
			{/if}
			<div class="flex flex-wrap items-center gap-2 text-sm">
				<StarRating value={data.product.avgRating} size="md" />
				<a href="#reviews" class="text-brand">{m.product_ratings({ count: data.product.reviewCount })}</a>
			</div>
			<div class="flex flex-wrap items-center gap-2">
				{#each data.categories as cat (cat.id)}
					<a class="c-badge no-underline hover:border-brand" href={`/c/${cat.slug}`}>{cat.name}</a>
				{/each}
				<span class="c-badge" title={lineageTitle}>{lineageLabel}</span>
			</div>
			<hr class="border-border" />
			<ProductPdpHighlights highlights={data.highlights} />
		</div>

		<div class="hidden lg:block">
			<ProductPdpBuyBox
				productId={data.product.id}
				variants={data.variants}
				bind:selectedVariantId
				bind:qty={cartQty}
				flashLabel={data.flashLabel}
				flashEndsAt={data.flashEndsAt}
				inCompareList={data.inCompareList}
				prefsEnabled={data.prefsEnabled}
				sizeGuides={data.sizeGuides}
				priceCurrency={data.product.priceCurrency === 'MMK' ? 'MMK' : 'USD'}
				sticky
			/>
		</div>
	</div>

	<div class="mt-6 lg:hidden">
		<ProductPdpBuyBox
			productId={data.product.id}
			variants={data.variants}
			bind:selectedVariantId
			bind:qty={cartQty}
			flashLabel={data.flashLabel}
			flashEndsAt={data.flashEndsAt}
			inCompareList={data.inCompareList}
			prefsEnabled={data.prefsEnabled}
			sizeGuides={data.sizeGuides}
			priceCurrency={data.product.priceCurrency === 'MMK' ? 'MMK' : 'USD'}
		/>
	</div>
</div>

{#if selectedVariant}
	<div
		class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface p-3 shadow-lg lg:hidden"
		aria-hidden="false"
	>
		<div class="flex items-center gap-3">
			<p class="min-w-0 flex-1 text-lg font-medium text-ink">
				<Price
					cents={selectedVariant.priceCents}
					catalogBase={data.product.priceCurrency === 'MMK' ? 'MMK' : 'USD'}
				/>
			</p>
			<form method="post" action="?/addToCart" class="shrink-0">
				<input type="hidden" name="variantId" value={selectedVariantId} />
				<input type="hidden" name="qty" value={cartQty} />
				<button type="submit" class="c-btn-primary c-touch px-6">{m.product_add_cart()}</button>
			</form>
		</div>
	</div>
{/if}

<ProductPdpSpecSections specSections={data.specSections} extraRows={specExtraRows} />
<ProductPdpBoxContents boxContents={data.boxContents} />
<ProductPdpDescription description={data.product.description} />

<section id="reviews" class="c-container space-y-6 border-t border-border py-10">
	<h2 class="text-xl font-bold text-ink">{m.product_reviews_title()}</h2>

	<div class="grid gap-8 lg:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
		<ProductPdpReviewsSummary
			avgRating={data.product.avgRating}
			reviewCount={data.product.reviewCount}
			histogram={data.ratingHistogram}
		/>

		<div class="min-w-0 space-y-6">
			<div class="flex flex-wrap gap-1 text-sm" role="group" aria-label={m.product_filter_stars()}>
				{#each starFilters as stars (stars ?? 'all')}
					<a
						href={starFilterHref(stars)}
						class="c-badge no-underline {data.activeStarFilter === stars
							? 'border-brand bg-brand-soft text-brand'
							: 'hover:border-brand'}"
					>
						{stars === null ? m.product_filter_all() : `${stars}★`}
					</a>
				{/each}
			</div>

			{#if form?.message}
				<p class="text-sm text-red-600">{form.message}</p>
			{/if}
			{#if form?.reviewPending}
				<p class="c-card p-3 text-sm text-ink">{m.product_review_pending()}</p>
			{/if}
			{#if form?.reviewReported}
				<p class="c-card p-3 text-sm text-ink">{m.product_review_reported()}</p>
			{/if}

			{#if data.canReview}
				<form method="post" action="?/review" class="c-card max-w-lg space-y-3 p-4" enctype="multipart/form-data">
					<input type="hidden" name="productId" value={data.product.id} />
					{#each reviewImageKeys as key (key)}
						<input type="hidden" name="imageKey" value={key} />
					{/each}
					<label class="block text-xs text-ink-muted">
						{m.product_review_rating()}
						<HoverSelect
							name="rating"
							class="mt-1 max-w-[8rem]"
							value="5"
							options={[5, 4, 3, 2, 1].map((r) => ({ value: String(r), label: m.product_review_star({ count: r }) }))}
						/>
					</label>
					<label class="block text-xs text-ink-muted">
						{m.product_review_title()}
						<input class="c-input mt-1" name="title" placeholder={m.product_review_title_ph()} />
					</label>
					<label class="block text-xs text-ink-muted">
						{m.product_review_body()}
						<textarea class="c-input mt-1 min-h-24" name="body" placeholder={m.product_review_body_ph()} required minlength="10"></textarea>
					</label>
					<label class="block text-xs text-ink-muted">
						{m.product_review_photos()}
						<input
							type="file"
							accept="image/*"
							multiple
							class="c-input mt-1"
							disabled={reviewUploadBusy || reviewImageKeys.length >= 5}
							onchange={(e) => presignReviewImages((e.currentTarget as HTMLInputElement).files)}
						/>
					</label>
					{#if reviewImageKeys.length}
						<p class="text-xs text-ink-muted">{m.product_review_attached({ count: reviewImageKeys.length })}</p>
					{/if}
					<button class="c-btn-primary c-btn-sm" type="submit" disabled={reviewUploadBusy}>{m.product_review_submit()}</button>
				</form>
			{:else}
				<p class="c-card max-w-lg p-4 text-sm text-ink-muted">
					{m.product_review_signin()}
				</p>
			{/if}

			<div class="space-y-4">
				{#each data.reviews as review (review.id)}
					<article class="c-card p-4">
						<div class="flex flex-wrap items-center gap-2">
							<StarRating value={review.rating} />
							{#if review.title}
								<strong class="text-sm text-ink">{review.title}</strong>
							{/if}
							{#if review.verifiedPurchase}
								<span class="c-badge border-emerald-200 bg-emerald-50 text-emerald-800 text-xs">{m.product_verified_purchase()}</span>
							{/if}
						</div>
						<p class="mt-2 text-sm text-ink-muted">{review.body}</p>
						{#if review.imageUrls.length}
							<div class="mt-3 flex flex-wrap gap-2">
								{#each review.imageUrls as url (url)}
									<img src={url} alt="" class="h-20 w-20 rounded-sm border border-border object-cover" loading="lazy" />
								{/each}
							</div>
						{/if}
						{#if review.adminReplyBody}
							<div class="mt-3 rounded-sm border border-brand/30 bg-brand-soft/30 p-3 text-sm">
								<p class="text-xs font-semibold text-brand">{m.product_official_response()}</p>
								<p class="mt-1 text-ink">{review.adminReplyBody}</p>
							</div>
						{/if}
						<div class="mt-3 flex flex-wrap items-center gap-3 text-xs">
							<button
								type="button"
								class="c-btn-ghost c-btn-sm disabled:opacity-50"
								disabled={review.viewerMarkedHelpful || helpfulBusy === review.id}
								onclick={() => markHelpful(review.id)}
							>
								{m.product_helpful({ count: helpfulCount(review.id, review.helpfulCount) })}
							</button>
							<form method="post" action="?/reportReview" class="inline-flex items-center gap-1">
								<input type="hidden" name="reviewId" value={review.id} />
								<input
									class="c-input !py-1 text-xs"
									name="reason"
									placeholder={m.product_report_reason_ph()}
									required
									minlength="3"
								/>
								<button type="submit" class="c-btn-ghost c-btn-sm">{m.product_report()}</button>
							</form>
						</div>
					</article>
				{:else}
					<p class="text-sm text-ink-muted">{m.product_no_reviews_filter()}</p>
				{/each}
			</div>
		</div>
	</div>
</section>

<section class="c-container space-y-4 border-t border-border py-10">
	<h2 class="text-xl font-bold text-ink">{m.product_qa_title()}</h2>
	<form method="post" action="?/question" class="flex max-w-xl flex-col gap-2 sm:flex-row sm:items-end">
		<input type="hidden" name="productId" value={data.product.id} />
		<label class="min-w-0 flex-1 text-xs text-ink-muted">
			{m.product_your_question()}
			<input class="c-input mt-1" name="body" placeholder={m.product_question_ph()} required minlength="5" />
		</label>
		<button class="c-btn-secondary c-touch shrink-0">{m.product_ask()}</button>
	</form>
	{#each data.questions as q (q.id)}
		<div class="c-card p-4 text-sm">
			<p class="font-medium text-ink">Q: {q.body}</p>
			{#each q.answers as a (a.id)}
				<div class="mt-2 border-l-2 border-brand pl-3">
					{#if a.isOfficial}
						<span class="c-badge mb-1 border-brand/40 bg-brand-soft text-brand text-xs">{m.product_official_answer()}</span>
					{/if}
					<p class="text-ink-muted">A: {a.body}</p>
				</div>
			{/each}
		</div>
	{/each}
</section>

<section class="c-container space-y-4 pb-16 pt-4 lg:pb-10">
	<h2 class="text-xl font-bold text-ink">{m.product_related_title()}</h2>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each data.related as card (card.product.slug)}
			<ProductCard {...card} />
		{/each}
	</div>
</section>
</StorefrontPageShell>