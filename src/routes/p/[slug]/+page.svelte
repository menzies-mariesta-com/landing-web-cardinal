<script lang="ts">
	import HoverSelect from '#lib/components/ui/HoverSelect.svelte';
	import ProductMediaCarousel from '#lib/components/shop/ProductMediaCarousel.svelte';
	import Price from '#lib/components/ui/Price.svelte';
	import StarRating from '#lib/components/ui/StarRating.svelte';
	import ProductCard from '#lib/components/shop/ProductCard.svelte';
	import StorefrontImage from '#lib/components/shop/StorefrontImage.svelte';
	import StorefrontPageShell from '#lib/components/shop/StorefrontPageShell.svelte';
	import StorefrontSeoHead from '#lib/components/shop/StorefrontSeoHead.svelte';
	import { crumbs } from '#lib/storefront/breadcrumbs.ts';
	import { LINEAGE_TAG_LABELS, lineageTooltip } from '#lib/domain/lineage.ts';
	import type { LineageTag } from '#lib/domain/enums.ts';
	import { stockLabel } from '#lib/stock.ts';
	import { page } from '$app/state';
	import { activeBcp47Locale } from '#lib/i18n/locale-bcp47.ts';
	import { I18N_STOREFRONT_ROUTE } from '#lib/i18n/routes/product.ts';
	import * as m from '#lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	void I18N_STOREFRONT_ROUTE;

	let { data, form }: PageProps = $props();

	let reviewImageKeys = $state<string[]>([]);
	let reviewUploadBusy = $state(false);
	let helpfulBusy = $state<number | null>(null);
	let localHelpful = $state<Record<number, number>>({});

	const starFilters = [null, 5, 4, 3, 2, 1] as const;

	async function presignReviewImages(files: FileList | null) {
		if (!files?.length) return;
		reviewUploadBusy = true;
		try {
			for (const file of Array.from(files).slice(0, 5 - reviewImageKeys.length)) {
				const res = await fetch('/api/reviews/presign', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					credentials: 'same-origin',
					body: JSON.stringify({
						productId: data.product.id,
						contentType: file.type,
						contentLength: file.size
					})
				});
				if (!res.ok) continue;
				const { url, key } = (await res.json()) as { url: string; key: string };
				const put = await fetch(url, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
				if (put.ok) reviewImageKeys = [...reviewImageKeys, key];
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

	let selectedVariantId = $state(0);
	$effect.pre(() => {
		if (selectedVariantId === 0 && data.variants[0]) {
			selectedVariantId = data.variants[0].id;
		}
	});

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
</script>

<StorefrontSeoHead
	title={`${data.product.title}${m.common_brand_suffix()}`}
	description={data.product.description?.slice(0, 160) ?? m.product_shop_at({ title: data.product.title })}
	path={`/p/${data.product.slug}`}
	ogImage={data.coverUrl ?? data.profileUrl ?? undefined}
	jsonLd={data.jsonLd}
/>

<StorefrontPageShell uxsRoute="/p/[slug]" breadcrumbs={productCrumbs}>
{#if data.draftPreview}
	<div class="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
		{m.product_draft_preview()}
	</div>
{/if}

<div class="c-container grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_360px]">
	<div class="space-y-4">
		<ProductMediaCarousel slides={data.mediaSlides} title={data.product.title} />
	</div>

	<div class="space-y-4 border-border lg:border-l lg:pl-8">
		<div class="flex flex-wrap items-center gap-2">
			{#if data.categories.length}
				{#each data.categories as cat (cat.id)}
					<a class="c-badge no-underline hover:border-brand" href={`/c/${cat.slug}`}>{cat.name}</a>
				{/each}
			{/if}
			<span class="c-badge" title={lineageTitle}>{lineageLabel}</span>
		</div>
		<div class="flex items-start gap-3">
			{#if data.profileUrl}
				<StorefrontImage
					src={data.profileUrl}
					alt={m.product_seller_alt({ title: data.product.title })}
					class="h-14 w-14 shrink-0 rounded-full border border-border object-cover shadow-sm"
					width={56}
					height={56}
				/>
			{/if}
			<h1 class="text-2xl font-normal text-ink">{data.product.title}</h1>
		</div>
		<div class="flex items-center gap-2 text-sm">
			<StarRating value={data.product.avgRating} size="md" />
			<a href="#reviews" class="text-brand">{m.product_ratings({ count: data.product.reviewCount })}</a>
		</div>
		<hr class="border-border" />
		{#if data.flashLabel}
			<p class="c-badge w-fit bg-brand text-white">{data.flashLabel}</p>
			{#if data.flashEndsAt}
				<p class="text-xs text-ink-muted">
					{m.product_ends_at({
						when: new Date(data.flashEndsAt).toLocaleString(activeBcp47Locale())
					})}
				</p>
			{/if}
		{/if}
		{#if selectedVariant}
			<p class="text-3xl text-ink">
				<Price cents={selectedVariant.priceCents} class="font-medium" />
			</p>
			<p class="text-sm text-green-700">{stockLabel(selectedVariant.stockQty, selectedVariant.reservedQty, selectedVariant.lowStockThreshold)}</p>
		{/if}

		{#if data.variants.length > 1}
			<label class="block text-sm font-bold text-ink">
				{m.product_style()}
				<HoverSelect
					class="mt-1"
					value={String(selectedVariantId)}
					onselect={(v) => (selectedVariantId = Number(v))}
					options={data.variants.map((v) => ({ value: String(v.id), label: v.sku }))}
				/>
			</label>
		{/if}

		<form method="post" action="?/addToCart">
			<input type="hidden" name="variantId" value={selectedVariantId} />
			<input type="hidden" name="qty" value="1" />
			<button type="submit" class="c-btn-primary c-touch w-full rounded-full py-3 text-base">{m.product_add_cart()}</button>
		</form>
		<form method="post" action="?/wishlist">
			<input type="hidden" name="productId" value={data.product.id} />
			<button type="submit" class="c-btn-secondary c-touch mt-2 w-full">{m.product_add_wishlist()}</button>
		</form>
		<form method="post" action="?/compare">
			<button type="submit" class="c-btn-ghost mt-2 w-full text-sm" disabled={!data.prefsEnabled}>
				{data.inCompareList ? m.product_remove_compare() : m.product_add_compare()}
			</button>
		</form>
		{#if data.sizeGuides.length}
			<div class="c-card mt-4 space-y-3 p-4 text-sm">
				<p class="font-bold text-ink">{m.category_size_guide()}</p>
				{#each data.sizeGuides as guide (guide.name)}
					<div>
						<p class="text-xs font-semibold text-ink-muted">{guide.name}</p>
						<p class="mt-1 whitespace-pre-wrap text-ink">{guide.body}</p>
					</div>
				{/each}
			</div>
		{/if}

		<div class="text-sm text-ink">
			<p class="font-bold">{m.product_about_item()}</p>
			<p class="mt-2 text-ink-muted">{data.product.description}</p>
		</div>
	</div>
</div>

<section id="reviews" class="c-container space-y-6 py-10">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<h2 class="text-xl font-bold text-ink">{m.product_reviews_title()}</h2>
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

	<h2 class="text-xl font-bold text-ink">{m.product_related_title()}</h2>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each data.related as card (card.product.slug)}
			<ProductCard {...card} />
		{/each}
	</div>
</section>
</StorefrontPageShell>